import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.db import init_db
from app.api.routes import router as api_router

app = FastAPI(
    title="Lenny Growth Assistant API",
    description="FastAPI backend powering RAG chat, Ship30 essay generation, model toggling, and artifact rendering based on Lenny's Podcast transcripts.",
    version="1.0.0"
)

# Enable CORS for React frontend (Vite default port 5173 / 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    print("[SERVER] Initializing Database & RAG Pipeline...")
    init_db()

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app": "Lenny Growth Assistant Backend",
        "docs": "/docs"
    }

app.include_router(api_router)

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
