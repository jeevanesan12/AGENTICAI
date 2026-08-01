# System Architecture Specification - Lenny Growth Assistant

---

## 1. High-Level System Architecture

```
                  ┌─────────────────────────────────────────┐
                  │              React + Vite               │
                  └────────────────────┬────────────────────┘
                                       │
                    ┌──────────────────┴──────────────────┐
                    │                                     │
             Sidebar / Chat Panel                 Artifact Viewer
                    │                                     │
                    └──────────────────┬──────────────────┘
                                       │ HTTP REST (Port 8000)
                  ┌────────────────────▼────────────────────┐
                  │            FastAPI Server               │
                  └────────────────────┬────────────────────┘
                                       │
     ┌─────────────────────────────────┼─────────────────────────────────┐
     │                                 │                                 │
Session API                        Chat API                         Artifact API
     │                                 │                                 │
     │                           Agent Router                            │
     │                                 │                                 │
     │             ┌───────────────────┼───────────────────┐             │
     │             │                   │                   │             │
     │         Q&A Tool           Ship30 Tool        Artifact Tool       │
     │             │                   │                   │             │
     │             └─────────┬─────────┴─────────┬─────────┘             │
     │                       │                   │                       │
     │               RAG Retriever           LLM Factory                 │
     │                       │                   │                       │
     │                  ChromaDB /       ┌───────┴───────┐               │
     │                 Transcripts       │               │               │
     │                                Ollama       OpenAI/Claude         │
     │                                   │               │               │
     └───────────────────────────────────┴───────┬───────┴───────────────┘
                                                 │
                                       PostgreSQL (Supabase) / SQLite
                                                 │
                                           - Sessions
                                           - Messages
                                           - AppConfig
```

---

## 2. Database Schema (ER Diagram)

```mermaid
erDiagram
    USERS {
        string id PK
        string name
        string email
        datetime created_at
    }
    SESSIONS {
        string id PK
        string title
        datetime created_at
        datetime updated_at
    }
    MESSAGES {
        string id PK
        string session_id FK
        string role
        text content
        string tool_used
        string artifact_type
        text artifact_content
        datetime created_at
    }
    APP_CONFIG {
        int id PK
        string active_model
        string temperature
        datetime updated_at
    }

    SESSIONS ||--o{ MESSAGES : "contains"
```

---

## 3. RAG Retrieval & Ingestion Pipeline Flow

```
[Lenny Podcast Transcripts (.md)] ──► [Chunker (800 chars)] ──► [SentenceTransformer (all-MiniLM-L6-v2)]
                                                                           │
                                                                           ▼
                                                                  [ChromaDB Collection]
                                                                           │
[User Query] ──► [Embed Query] ──► [Top 5 Similarity Chunks] ──────────────┘
                                          │
                                          ▼
                         [Strict Context System Prompt]
                                          │
                                          ▼
                       [LLM Synthesis / Grounded Answer]
```

---

## 4. Agent Router Execution Logic

```mermaid
flowchart TD
    A[Incoming Chat Request] --> B{Check Prompt Keywords}
    
    B -->|contains: essay, ship30, linkedin| C[Ship30 Tool]
    B -->|contains: html, css, artifact, landing page| D[Artifact Tool]
    B -->|else| E[Q&A Tool]
    
    C --> F[Retrieve RAG Context]
    F --> G[LLM Prompt: ~1250 Word Structured Essay]
    G --> H[Return Content + Markdown Artifact]

    D --> I[Generate Live HTML / CSS Code]
    I --> J[Return Content + HTML Artifact for iframe]

    E --> K[Retrieve Top 5 Transcript Chunks]
    K --> L{Relevant Context Found?}
    L -->|Yes| M[Synthesize Answer from Transcripts ONLY]
    L -->|No| N[Return: Couldn't find that in Lenny's podcast.]
```

---

## 5. End-to-End Interaction Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React Frontend
    participant API as FastAPI Backend
    participant Router as Agent Router
    participant RAG as RAG Pipeline
    participant LLM as LLM Provider (Ollama/OpenAI)
    participant DB as Database

    User->>UI: Types "How does Airbnb grow?"
    UI->>API: POST /chat { session_id, prompt }
    API->>DB: Save User Message
    API->>Router: route_agent_request(prompt)
    Router->>RAG: search_transcripts("How does Airbnb grow?")
    RAG-->>Router: Top 5 Relevant Transcript Chunks
    Router->>LLM: generate_llm_response(prompt, context)
    LLM-->>Router: Grounded Response text
    Router-->>API: Agent Result Object
    API->>DB: Save Assistant Message
    API-->>UI: Return JSON Response
    UI->>User: Render Markdown message in Chat Window
```
