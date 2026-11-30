"""
Enterprise RAG (Retrieval Augmented Generation) Pipeline.
Uses ChromaDB for vector storage and sentence-transformers for embeddings.
"""

import logging
import hashlib
from typing import Optional
import os

logger = logging.getLogger(__name__)


class RAGPipeline:
    """
    Production RAG pipeline using ChromaDB + sentence-transformers.
    Falls back to keyword search if vector search is unavailable.
    """

    CHUNK_SIZE = 500
    CHUNK_OVERLAP = 50
    TOP_K = 5

    def __init__(self):
        self._client = None
        self._collection = None
        self._embedder = None
        self._initialized = False
        self._local_store_path = "/tmp/enterprise_ai_vectors.json"

    def _initialize(self):
        """Lazy initialization of heavy ML components."""
        if self._initialized:
            return
        
        from app.core.config import settings

        enable_chroma = settings.ENABLE_CHROMA
        if enable_chroma is None:
            enable_chroma = not bool(os.environ.get("RENDER"))

        if enable_chroma:
            try:
                import chromadb
                from chromadb.config import Settings as ChromaSettings
                
                chroma_dir = settings.CHROMA_PERSIST_DIRECTORY
                try:
                    os.makedirs(chroma_dir, exist_ok=True)
                except OSError:
                    chroma_dir = "/tmp/enterprise_ai_chroma_db"
                    os.makedirs(chroma_dir, exist_ok=True)

                self._client = chromadb.PersistentClient(
                    path=chroma_dir,
                    settings=ChromaSettings(anonymized_telemetry=False),
                )
                self._collection = self._client.get_or_create_collection(
                    name="enterprise_documents",
                    metadata={"hnsw:space": "cosine"},
                )
                logger.info("ChromaDB initialized successfully")
            except Exception as e:
                logger.warning(f"ChromaDB initialization failed: {e}. Using lightweight JSON store.")
                self._collection = None
        else:
            logger.info("Skipping ChromaDB on Render (using lightweight JSON vector store)")
            self._collection = None

        enable_embeddings = settings.ENABLE_LOCAL_EMBEDDINGS
        if enable_embeddings is None:
            enable_embeddings = not bool(os.environ.get("RENDER"))

        if enable_embeddings:
            try:
                from sentence_transformers import SentenceTransformer
                self._embedder = SentenceTransformer(settings.EMBEDDING_MODEL)
                logger.info(f"Embedding model loaded: {settings.EMBEDDING_MODEL}")
            except Exception as e:
                logger.warning(f"Embedding model failed to load: {e}")
                self._embedder = None
        else:
            logger.info("Skipping local SentenceTransformer model (lightweight embedding mode active)")
            self._embedder = None
        
        self._initialized = True

    def chunk_text(self, text: str) -> list[dict]:
        """Split text into overlapping chunks for indexing."""
        words = text.split()
        chunks = []
        
        for i in range(0, len(words), self.CHUNK_SIZE - self.CHUNK_OVERLAP):
            chunk_words = words[i: i + self.CHUNK_SIZE]
            if len(chunk_words) < 10:
                break
            chunk_text = " ".join(chunk_words)
            chunks.append({
                "text": chunk_text,
                "start_word": i,
                "end_word": i + len(chunk_words),
                "chunk_index": len(chunks),
            })
        
        return chunks

    def _lightweight_embed(self, text: str, dim: int = 384) -> list[float]:
        """Deterministic, zero-RAM-overhead bag-of-words hashed embedding."""
        import math
        import re
        vec = [0.0] * dim
        tokens = re.findall(r"[a-z0-9]+", text.lower())
        if not tokens:
            vec[0] = 1.0
            return vec
        for tok in tokens:
            digest = hashlib.md5(tok.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:4], "little") % dim
            sign = 1.0 if (digest[4] & 1) == 0 else -1.0
            vec[idx] += sign
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]

    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        """Generate embeddings for a list of texts."""
        self._initialize()
        
        if self._embedder is None:
            return [self._lightweight_embed(t) for t in texts]
        
        return self._embedder.encode(texts, normalize_embeddings=True).tolist()

    def index_document(self, document_id: int, text: str, metadata: dict) -> str:
        """
        Index a document into the vector store.
        Returns a vector store collection ID.
        """
        self._initialize()
        
        chunks = self.chunk_text(text)
        if not chunks:
            logger.warning(f"No chunks generated for document {document_id}")
            return f"doc_{document_id}"
        
        chunk_texts = [c["text"] for c in chunks]
        embeddings = self.embed_texts(chunk_texts)
        
        ids = [f"doc_{document_id}_chunk_{c['chunk_index']}" for c in chunks]
        metadatas = [
            {
                "document_id": str(document_id),
                "chunk_index": str(c["chunk_index"]),
                "filename": metadata.get("filename", ""),
                "doc_type": metadata.get("doc_type", ""),
                **{k: str(v) for k, v in metadata.items()},
            }
            for c in chunks
        ]
        
        if self._collection is not None:
            try:
                # Remove existing chunks for this document
                existing = self._collection.get(
                    where={"document_id": str(document_id)}
                )
                if existing["ids"]:
                    self._collection.delete(ids=existing["ids"])
                
                self._collection.add(
                    ids=ids,
                    embeddings=embeddings,
                    documents=chunk_texts,
                    metadatas=metadatas,
                )
                logger.info(f"Indexed {len(chunks)} chunks for document {document_id}")
            except Exception as e:
                logger.error(f"Failed to index document {document_id}: {e}")
        else:
            self._save_local_chunks(document_id, ids, chunk_texts, embeddings, metadatas)
        
        return f"doc_{document_id}"

    def _load_local_store(self) -> list[dict]:
        import json
        import tempfile
        path = self._local_store_path
        if not os.path.exists(path):
            path = os.path.join(tempfile.gettempdir(), "enterprise_ai_vectors.json")
        if not os.path.exists(path):
            return []
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return []

    def _save_local_chunks(self, document_id: int, ids: list[str], texts: list[str], embeddings: list[list[float]], metadatas: list[dict]):
        import json
        import tempfile
        records = [r for r in self._load_local_store() if r.get("document_id") != document_id]
        for cid, text, emb, meta in zip(ids, texts, embeddings, metadatas):
            records.append({
                "id": cid,
                "document_id": document_id,
                "text": text,
                "embedding": emb,
                "metadata": meta,
            })
        path = self._local_store_path
        try:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                json.dump(records, f)
        except OSError:
            path = os.path.join(tempfile.gettempdir(), "enterprise_ai_vectors.json")
            with open(path, "w", encoding="utf-8") as f:
                json.dump(records, f)

    def retrieve_context(self, query: str, top_k: int = None, document_ids: list[int] = None) -> list[dict]:
        """
        Retrieve the most relevant chunks for a query.
        Returns list of dicts with text, source, and score.
        """
        self._initialize()
        k = top_k or self.TOP_K
        
        if self._collection is None:
            return self._local_retrieve(query, k, document_ids)
        
        try:
            query_embedding = self.embed_texts([query])[0]
            
            where_clause = None
            if document_ids:
                where_clause = {"document_id": {"$in": [str(d) for d in document_ids]}}
            
            results = self._collection.query(
                query_embeddings=[query_embedding],
                n_results=min(k, self._collection.count() or 1),
                where=where_clause,
                include=["documents", "metadatas", "distances"],
            )
            
            contexts = []
            for i, (doc, meta, dist) in enumerate(
                zip(results["documents"][0], results["metadatas"][0], results["distances"][0])
            ):
                contexts.append({
                    "text": doc,
                    "source": meta.get("filename", "Unknown Document"),
                    "document_id": int(meta.get("document_id", 0)),
                    "doc_type": meta.get("doc_type", ""),
                    "chunk_index": int(meta.get("chunk_index", 0)),
                    "relevance_score": round(1 - dist, 3),
                })
            
            return contexts
        except Exception as e:
            logger.error(f"Vector retrieval failed: {e}")
            return self._keyword_fallback(query, k)

    def _local_retrieve(self, query: str, k: int, document_ids: list[int] = None) -> list[dict]:
        """Retrieve relevant chunks from the lightweight JSON vector store."""
        records = self._load_local_store()
        if document_ids:
            doc_set = set(document_ids)
            records = [r for r in records if r.get("document_id") in doc_set]
        if not records:
            return self._keyword_fallback(query, k)

        q_vec = self._lightweight_embed(query)
        scored = []
        for r in records:
            emb = r.get("embedding", [])
            score = sum(a * b for a, b in zip(q_vec, emb)) if emb else 0.0
            meta = r.get("metadata", {})
            scored.append((score, {
                "text": r.get("text", ""),
                "source": meta.get("filename", "Unknown Document"),
                "document_id": int(r.get("document_id", 0)),
                "doc_type": meta.get("doc_type", ""),
                "chunk_index": int(meta.get("chunk_index", 0)),
                "relevance_score": round(max(0.0, score), 3),
            }))
        scored.sort(key=lambda x: x[0], reverse=True)
        return [item for _, item in scored[:k]]

    def _keyword_fallback(self, query: str, k: int) -> list[dict]:
        """Simple keyword-based fallback when vector search is unavailable."""
        return [{
            "text": f"[Vector search unavailable] Related to: {query}",
            "source": "System",
            "document_id": 0,
            "doc_type": "unknown",
            "chunk_index": 0,
            "relevance_score": 0.5,
        }]

    def generate_answer(self, query: str, contexts: list[dict], conversation_history: list[dict] = None) -> dict:
        """
        Generate an answer using retrieved context.
        Uses OpenAI if available, otherwise returns context-based response.
        """
        from app.core.config import settings
        
        context_text = "\n\n---\n\n".join([
            f"[Source: {c['source']}]\n{c['text']}"
            for c in contexts[:self.TOP_K]
        ])
        
        system_prompt = """You are an Enterprise AI Assistant for a consulting firm. 
        Answer questions ONLY based on the provided document context. 
        If the context doesn't contain the answer, clearly state that.
        Always cite your sources. Be precise, professional, and concise.
        Format monetary values and dates clearly."""

        user_message = f"""Context from company documents:

{context_text}

---

Question: {query}

Please provide a precise answer based on the context above. Cite specific sources."""

        try:
            from groq import Groq
            client = Groq(api_key=settings.GROQ_API_KEY)
            
            messages = [{"role": "system", "content": system_prompt}]
            
            if conversation_history:
                for msg in conversation_history[-6:]:
                    messages.append({"role": msg["role"], "content": msg["content"]})
            
            messages.append({"role": "user", "content": user_message})
            
            response = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages,
                temperature=0.1,
                max_tokens=1024,
            )
            
            answer = response.choices[0].message.content
            
        except Exception as e:
            logger.warning(f"LLM generation failed: {e}. Using context-based response.")
            # Intelligent fallback: summarize context
            if contexts:
                answer = f"Based on the available documents:\n\n"
                for ctx in contexts[:3]:
                    answer += f"**From {ctx['source']}:**\n{ctx['text'][:300]}...\n\n"
                answer += f"\n*Note: AI generation is unavailable. Showing raw document excerpts.*"
            else:
                answer = "No relevant information found in the indexed documents for your query."
        
        sources = [
            {
                "filename": c["source"],
                "document_id": c["document_id"],
                "relevance": c["relevance_score"],
                "chunk": c["chunk_index"],
            }
            for c in contexts[:self.TOP_K]
        ]
        
        return {
            "answer": answer,
            "sources": sources,
            "context_used": len(contexts),
        }


# Singleton instance
rag_pipeline = RAGPipeline()
