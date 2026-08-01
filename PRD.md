# Product Requirements Document (PRD)

## Project Name: Lenny Growth Assistant
**Author:** Jeevanesan  
**Version:** 1.0.0  

---

## 1. Problem Statement
Product managers, founders, and growth marketers struggle to search through hundreds of hours of raw podcast interviews to extract actionable frameworks on acquisition, retention, and product-market fit. Existing generic AI assistants suffer from hallucinations and lack grounding in domain-specific expert interviews.

---

## 2. Product Goals
1. **Grounded AI Retrieval**: Provide 100% transcript-grounded answers from Lenny's Podcast transcripts with zero external hallucination.
2. **Multi-Format Output Generation**: Enable users to generate formatted Ship30 long-form essays and live HTML landing pages directly from podcast knowledge.
3. **Flexible LLM Runtime**: Support seamless switching between local open-weights LLMs (Ollama) and cloud APIs (OpenAI/Claude).
4. **Intuitive Claude-Style UX**: Deliver a split-screen experience with message history and interactive artifact rendering.

---

## 3. User Personas
- **Startup Founders**: Looking for battle-tested growth loops and pricing advice from leaders like Brian Chesky and Elena Verna.
- **Product Managers**: Seeking framework templates for PRDs, North Star metrics, and retention strategies.
- **Growth Content Creators**: Converting podcast insights into high-converting Ship30 essays and social posts.

---

## 4. User Stories

| ID | Persona | Action | Benefit |
| :--- | :--- | :--- | :--- |
| **US-1** | Founder | Ask "How does Airbnb grow?" | Get an answer strictly synthesized from Brian Chesky's podcast transcript. |
| **US-2** | Content Writer | Request a "Ship30 essay on product market fit" | Receive a 1250-word structured post with hook, bullets, and actionable takeaways. |
| **US-3** | UI Developer | Request "Create landing page" | See an interactive HTML page rendered inside a live iframe preview panel. |
| **US-4** | Engineer | Toggle active LLM between Ollama and OpenAI | Run locally for offline privacy or switch to cloud APIs for complex tasks. |
| **US-5** | PM | Create new chat sessions | Manage multiple independent research threads with persistent message history. |

---

## 5. Functional Requirements

### 5.1 Backend & APIs
- **FR-1.1**: `POST /session` creates a session ID and initializes record in PostgreSQL/SQLite.
- **FR-1.2**: `GET /sessions` lists all active chat sessions.
- **FR-1.3**: `GET /messages/{session_id}` returns chronologically sorted message history.
- **FR-1.4**: `POST /chat` executes Agent Router logic, queries vector store, invokes LLM, and persists messages.
- **FR-1.5**: `POST /switch-model` updates active LLM provider configuration.
- **FR-1.6**: Strict Grounding Guardrail: If query context is absent from podcast transcripts, return `"I couldn't find that in Lenny's podcast."`

### 5.2 Agent Router
- **FR-2.1**: **Ship30 Tool**: Activated by keywords `essay`, `ship30`, `linkedin`.
- **FR-2.2**: **Artifact Tool**: Activated by keywords `markdown`, `html`, `css`, `artifact`, `landing page`.
- **FR-2.3**: **Q&A Tool**: Default fallback for standard conversational inquiries.

### 5.3 Frontend & UI
- **FR-3.1**: Left Sidebar rendering session history and model switcher.
- **FR-3.2**: Central Chat Window displaying markdown responses.
- **FR-3.3**: Right Artifact Panel rendering HTML inside `<iframe srcDoc={...}>` and formatted Markdown documents.

---

## 6. Non-Functional Requirements
- **NFR-1 Latency**: Vector retrieval + response generation under 3 seconds for local fallbacks.
- **NFR-2 Reliability**: Automatic fallback to local synthesis if remote LLM APIs or Ollama instances are offline.
- **NFR-3 Security**: HTML artifacts rendered within sandboxed iframe elements to prevent script injection into main app frame.

---

## 7. Delivery Timeline

| Time Window | Milestone | Status |
| :--- | :--- | :--- |
| **6:00 – 7:00 PM** | FastAPI backend & Database models | ✅ Complete |
| **7:00 – 8:00 PM** | RAG retrieval pipeline & transcript indexing | ✅ Complete |
| **8:00 – 9:00 PM** | Model toggle & Agent Router | ✅ Complete |
| **9:00 – 10:00 PM** | React + Vite Split-Screen UI | ✅ Complete |
| **10:00 – 11:00 PM**| End-to-end integration & verification | ✅ Complete |
| **11:00 PM – 12:00 AM**| Documentation, agent logs, & submission | ✅ Complete |
