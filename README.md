# Lenny Growth Assistant 🚀

A full-stack, enterprise-grade AI Chatbot & Artifact Generation System built on **FastAPI**, **React + Vite**, **Lenny's Podcast RAG**, **Ollama local LLM**, and **OpenAI/Claude Model Switching**.

---

## 🌟 Key Features

1. **RAG Knowledge Retrieval**: Grounded strictly in 300+ Lenny's Podcast transcripts using ChromaDB & vector search embeddings.
2. **Agentic Router**: Intelligent keyword and intent routing to:
   - **Q&A Tool**: Direct grounded answers from podcast transcripts.
   - **Ship30 Tool**: Generates structured 1250-word essays with strong hooks, bullet points, and actionable takeaways.
   - **Artifact Tool**: Produces live HTML landing pages and formatted Markdown strategy documents.
3. **Model Toggle Engine**: Switch dynamically between local **Ollama (`llama3.2:3b`)** and cloud **OpenAI (`gpt-4o-mini`) / Claude**.
4. **Claude-Style Split Screen UI**:
   - Left Sidebar: Session management & Model switcher.
   - Main Chat: Markdown-rendered conversational interface.
   - Right Artifact Panel: Live `<iframe srcDoc={...}>` rendering for interactive HTML pages and Markdown viewer.
5. **Database Persistence**: Session & Chat history stored in **PostgreSQL (Supabase)** or local **SQLite**.

---

## 📁 Repository Structure

```
lenny-growth-assistant/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI REST endpoints
│   │   ├── agents/       # Agent Router (Q&A, Ship30, Artifact)
│   │   ├── rag/          # RAG Ingestion & Vector Retrieval
│   │   ├── database/     # SQLAlchemy Models & Connection
│   │   ├── services/     # LLM Provider Factory (Ollama / OpenAI / Claude)
│   │   └── main.py       # FastAPI Entry Point
│   ├── transcripts_repo/ # Cloned Lenny Podcast Transcripts (300+ episodes)
│   └── requirements.txt
├── frontend/             # React + Vite + Tailwind UI
├── docs/                 # Documentation assets
├── README.md             # Setup & overview
├── design.md             # UX/UI Design specification
├── PRD.md                # Product Requirements Document
├── architecture.md       # Technical Architecture & Diagrams
├── agent_logs/           # Sample agent interaction logs
│   ├── chat1.md
│   ├── chat2.md
│   └── chat3.md
└── video/                # Video transcript & checklist
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm
- (Optional) Ollama running locally (`ollama run llama3.2:3b`)

---

### Step 1 — Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
# On Windows: venv\Scripts\activate
# On macOS/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run FastAPI server
uvicorn app.main:app --reload --port 8000
```

FastAPI Interactive Swagger Docs: `http://localhost:8000/docs`

---

### Step 2 — Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run Vite dev server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

### Step 3 — (Optional) Run Local LLM with Ollama

```bash
# Download and launch Ollama model
ollama run llama3.2:3b
```

---

## ⚙️ Environment Variables (`backend/.env`)

```env
# Database Configuration (Defaults to local SQLite if omitted)
DATABASE_URL=postgresql://postgres:password@db.supabase.co:5432/postgres

# Model Provider Keys
DEFAULT_MODEL=ollama
OLLAMA_HOST=http://localhost:11434/api/generate
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

---

## 🔌 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `POST /session` | `POST` | Create new chat session |
| `GET /sessions` | `GET` | List active chat sessions |
| `GET /messages/{session_id}` | `GET` | Fetch history for session |
| `POST /chat` | `POST` | Send prompt to Agent Router & return grounded response |
| `POST /artifact` | `POST` | Generate standalone HTML/Markdown artifact |
| `POST /switch-model` | `POST` | Switch active model (`ollama` \| `openai` \| `claude`) |
| `GET /config` | `GET` | Fetch current backend status and active model |

---

## 📈 Future Improvements
- Multi-modal image analysis for growth charts.
- HyDE (Hypothetical Document Embeddings) for deeper semantic retrieval.
- Multi-user authentication & enterprise team spaces.
