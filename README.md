# Enterprise AI Workflow Intelligence Platform

An AI-powered enterprise automation system that helps organizations process business documents, extract insights, automate workflows, and provide intelligent knowledge assistance using modern AI techniques.

**Live App:** [Enterprise AI | Workflow Intelligence Platform](https://enterprise-ai-platform-red.vercel.app)

## 🌟 Key Features

1. **Intelligent Document Processing**
   - Automatically ingests PDF, DOCX, and TXT files
   - Uses NLP/LLM to classify document types (Invoices, Contracts, POs, etc.)
   - Extracts key entities (Companies, Dates, Amounts, Payment Terms)
   - Performs automated Risk Analysis (identifies missing clauses, unusual amounts)

2. **Enterprise RAG Knowledge Assistant**
   - A semantic search and chat interface built on `ChromaDB` and `SentenceTransformers`
   - Answers questions strictly based on uploaded company documents
   - Provides concrete source citations & relevance scoring for transparency

3. **AI Workflow Automation Engine**
   - Automatically calculates an AI Confidence Score and Risk Level
   - Detects missing mandatory fields
   - Recommends workflow routing (Auto-Approve, Manual Review, Escalate)
   - Allows Managers/Admins to quickly act on AI recommendations

4. **Business Analytics Dashboard**
   - Professional Dark-Mode SAP-style enterprise dashboard
   - Real-time KPIs, historical trends, and risk distribution analysis

5. **Role-Based Access Control (RBAC)**
   - **Admin:** Full access to all documents, workflows, and user management
   - **Manager:** Can view all documents and approve/reject workflows
   - **Employee:** Can upload documents, use the chat assistant, and view only their own documents

## 🏗️ Architecture

### Backend (Python/FastAPI)
- **Framework:** FastAPI (Async, high-performance)
- **Database:** PostgreSQL (with AsyncPG and SQLAlchemy 2.0 ORM)
- **AI/ML:** LangChain, HuggingFace Sentence Transformers (`all-MiniLM-L6-v2`), Groq-hosted Llama
- **Vector DB:** ChromaDB (Persistent local storage)
- **Security:** JWT Authentication, Bcrypt Password Hashing, RBAC Middleware

### Frontend (React/Vite)
- **Framework:** React 18, React Router DOM v6
- **State Management:** Zustand (with local storage persistence)
- **Styling:** Custom Enterprise Design System (Vanilla CSS with CSS Variables, Dark Mode)
- **Data Visualization:** Recharts
- **HTTP Client:** Axios with response interceptors

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL server running locally

### 1. Database Setup
Create a PostgreSQL database named `enterprise_ai_db`:
```sql
CREATE DATABASE enterprise_ai_db;
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Create .env file based on .env.example and add your OpenAI API Key
cp .env.example .env

```
> *Note: The application automatically creates the database tables on the first server startup via `init_db()`.*
Start the server:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`.

## Manual Deployment (Vercel + Render)

Deploy the React frontend to Vercel and the FastAPI backend plus PostgreSQL to Render. No container setup is required.

### 1. Deploy the backend and database to Render

1. Create a PostgreSQL database in Render and copy its **internal database URL**.
2. Create a Render Web Service connected to this repository. Set the root directory to `backend` and runtime to Python.
3. Configure:
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add these environment variables to the web service:
   - `DATABASE_URL`: the Render PostgreSQL internal URL
   - `SECRET_KEY`: a long, unique random value
   - `ALLOWED_ORIGINS`: JSON list containing the Vercel site URL, e.g. `["https://your-project.vercel.app"]`
   - `SEED_DEMO_USERS`: `false`
   - `GROQ_API_KEY`: your Groq API key (needed for generated chat responses)
5. Add a persistent disk mounted at `/var/data`, then set:
   - `UPLOAD_DIR=/var/data/uploads`
   - `CHROMA_PERSIST_DIRECTORY=/var/data/chroma_db`
6. Deploy and confirm the service health at `https://your-render-service.onrender.com/api/health`.

The backend creates database tables on startup. Confirm your Render plan supports persistent disks; otherwise, use external persistent storage for uploads and the vector index.

### 2. Deploy the frontend to Vercel

1. Import the same repository into Vercel and set the project root directory to `frontend`.
2. Set the build command to `npm run build` and the output directory to `dist`.
3. Add the environment variable `VITE_API_URL=https://your-render-service.onrender.com/api`.
4. Deploy and open the Vercel URL.

If you use a custom Vercel domain, update Render's `ALLOWED_ORIGINS` to that exact HTTPS origin and redeploy the backend. Vite embeds `VITE_API_URL` at build time, so redeploy the frontend after changing it.

Registering through the app creates employee accounts. The first admin must be provisioned securely; do not enable demo-user seeding on a public deployment because its sample credentials are public.

### 4. Sample Users (Automatically seeded if script provided or register via API)
The frontend login page has a "Quick Demo Access" feature that automatically fills in credentials for testing the 3 different roles.
*You will need to manually register these users via the `/api/auth/register` endpoint or database script first.*

## 📁 Folder Structure

```
enterprise-ai-platform/
├── backend/
│   ├── app/
│   │   ├── api/routes/    # FastAPI endpoint definitions
│   │   ├── core/          # Config, Security, Logging
│   │   ├── db/            # SQLAlchemy database setup
│   │   ├── models/        # SQLAlchemy DB Models
│   │   ├── schemas/       # Pydantic validation schemas
│   │   └── services/      # Core business logic
│   │       ├── ai/        # RAG Pipeline, Embeddings
│   │       ├── document/  # NLP Extraction, OCR, Cleaning
│   │       └── workflow/  # Risk Assessment, Routing Rules
│   ├── data/              # Uploads, ChromaDB, FAISS Index
│   └── tests/             # Pytest Unit Tests
└── frontend/
    ├── src/
    │   ├── components/    # Reusable UI elements (Layout)
    │   ├── pages/         # React Route Pages (Dashboard, Chat, etc)
    │   ├── services/      # Axios API Client
    │   ├── store/         # Zustand global state
    │   └── styles/        # Enterprise Design System CSS
    └── package.json
```
