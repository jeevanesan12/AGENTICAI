# Video Demo Transcript & Submission Checklist

**Presenter:** Jeevanesan  
**Target Duration:** < 3 minutes  

---

## 🎙️ Spoken Video Script

> "Hi, I'm Jeevanesan. Today I'm excited to demo **Lenny Growth Assistant**, a full-stack AI platform built to turn 300+ Lenny's Podcast interviews into an actionable, grounded growth co-pilot.

> Let's look at the core architecture and key features:

> 1. **FastAPI Backend & Database Persistence**: Powered by a high-performance FastAPI server with SQLAlchemy supporting Supabase PostgreSQL and local SQLite. All sessions, chat messages, and model configs are stored persistently.
> 2. **RAG Knowledge Retrieval**: Every Q&A answer is strictly grounded in Lenny's Podcast transcript embeddings using ChromaDB and Sentence Transformers. If information isn't in the transcripts, the agent explicitly says *"I couldn't find that in Lenny's podcast."*
> 3. **Agent Router**: Incoming queries are intelligently routed:
>    - Asking about growth tactics triggers **RAG Q&A**.
>    - Asking for essays triggers the **Ship30 Writer Tool**, outputting a 1250-word structured post with hooks and actionable takeaways.
>    - Asking for landing pages triggers the **Artifact Generator Tool**.
> 4. **Claude-Style Split Screen UI & Artifact Viewer**: Formatted markdown renders in the central chat window, while live interactive HTML landing pages render inside a sandboxed iframe viewer on the right.
> 5. **Model Switcher**: You can toggle dynamically between local open-source LLMs running on **Ollama** (`llama3.2:3b`) and cloud APIs like **OpenAI** (`gpt-4o-mini`) or **Claude**.

> Thank you for reviewing Lenny Growth Assistant!"

---

## ✅ Feature Checklist Matrix

| Evaluation Requirement | Implementation Location | Verification Status |
| :--- | :--- | :--- |
| **1. FastAPI Backend** | `backend/app/main.py` | ✅ Verified |
| **2. LLM Integration** | `backend/app/services/llm_services.py` | ✅ Verified |
| **3. RAG Chatbot** | `backend/app/rag/rag_pipeline.py` | ✅ Verified |
| **4. Ollama / OpenAI / Claude Switch** | `POST /switch-model` & `AppConfig` | ✅ Verified |
| **5. Chat & Session Persistence** | `Session` & `Message` SQLAlchemy models | ✅ Verified |
| **6. HTML & Markdown Artifact Viewer** | `frontend/src/components/ArtifactViewer.jsx` | ✅ Verified |
| **7. Agent Router (Ship30, Artifact, Q&A)** | `backend/app/agents/router.py` | ✅ Verified |
| **8. Comprehensive Documentation** | `README.md`, `design.md`, `PRD.md`, `architecture.md` | ✅ Verified |
| **9. Agent Interaction Logs** | `agent_logs/chat1.md`, `chat2.md`, `chat3.md` | ✅ Verified |
