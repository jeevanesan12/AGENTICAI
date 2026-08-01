from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from typing import List, Optional
import datetime

from app.database.db import get_db
from app.database.models import Session, Message, AppConfig
from app.agents.router import route_agent_request

router = APIRouter()

class CreateSessionResponse(BaseModel):
    id: str
    title: str
    created_at: str

class SessionItem(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str

class MessageItem(BaseModel):
    id: str
    session_id: str
    role: str
    content: str
    tool_used: Optional[str] = None
    artifact_type: Optional[str] = None
    artifact_content: Optional[str] = None
    created_at: str

class ChatRequest(BaseModel):
    session_id: str
    prompt: str

class SwitchModelRequest(BaseModel):
    model: str # 'ollama' | 'openai' | 'claude'

class ArtifactRequest(BaseModel):
    type: str # 'html' | 'markdown'
    prompt: str

@router.post("/session", response_model=CreateSessionResponse)
def create_session(db: DBSession = Depends(get_db)):
    """POST /session: Create a new chat session."""
    session = Session(title="New Growth Chat")
    db.add(session)
    db.commit()
    db.refresh(session)
    return CreateSessionResponse(
        id=session.id,
        title=session.title,
        created_at=session.created_at.isoformat()
    )

@router.get("/sessions", response_model=List[SessionItem])
def list_sessions(db: DBSession = Depends(get_db)):
    """GET /sessions: List all active sessions sorted by updated_at."""
    sessions = db.query(Session).order_by(Session.updated_at.desc()).all()
    return [
        SessionItem(
            id=s.id,
            title=s.title,
            created_at=s.created_at.isoformat(),
            updated_at=s.updated_at.isoformat()
        )
        for s in sessions
    ]

@router.get("/messages/{session_id}", response_model=List[MessageItem])
def get_messages(session_id: str, db: DBSession = Depends(get_db)):
    """GET /messages/{session_id}: Get message history for a session."""
    messages = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at.asc()).all()
    return [
        MessageItem(
            id=m.id,
            session_id=m.session_id,
            role=m.role,
            content=m.content,
            tool_used=m.tool_used,
            artifact_type=m.artifact_type,
            artifact_content=m.artifact_content,
            created_at=m.created_at.isoformat()
        )
        for m in messages
    ]

@router.post("/chat")
def handle_chat(req: ChatRequest, db: DBSession = Depends(get_db)):
    """POST /chat: Main messaging endpoint executing Agent Router and message logging."""
    session = db.query(Session).filter(Session.id == req.session_id).first()
    if not session:
        # Create session automatically if missing
        session = Session(id=req.session_id, title=req.prompt[:30] + "...")
        db.add(session)
        db.commit()

    # Save user message
    user_msg = Message(
        session_id=session.id,
        role="user",
        content=req.prompt
    )
    db.add(user_msg)
    
    # Update session title if first message
    if session.title == "New Growth Chat":
        session.title = req.prompt[:35] + ("..." if len(req.prompt) > 35 else "")
    session.updated_at = datetime.datetime.utcnow()

    # Get active model config
    config = db.query(AppConfig).filter(AppConfig.id == 1).first()
    active_model = config.active_model if config else "ollama"

    # Route agent execution
    result = route_agent_request(req.prompt, active_model=active_model)

    # Save assistant response message
    assistant_msg = Message(
        session_id=session.id,
        role="assistant",
        content=result["content"],
        tool_used=result.get("tool_used"),
        artifact_type=result.get("artifact_type"),
        artifact_content=result.get("artifact_content")
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "id": assistant_msg.id,
        "session_id": session.id,
        "role": "assistant",
        "content": assistant_msg.content,
        "tool_used": assistant_msg.tool_used,
        "artifact_type": assistant_msg.artifact_type,
        "artifact_content": assistant_msg.artifact_content,
        "created_at": assistant_msg.created_at.isoformat(),
        "active_model": active_model
    }

@router.post("/artifact")
def create_artifact(req: ArtifactRequest, db: DBSession = Depends(get_db)):
    """POST /artifact: Direct artifact generation endpoint."""
    config = db.query(AppConfig).filter(AppConfig.id == 1).first()
    active_model = config.active_model if config else "ollama"
    
    result = route_agent_request(f"{req.prompt} artifact {req.type}", active_model=active_model)
    return {
        "type": result.get("artifact_type", req.type),
        "content": result.get("artifact_content", result.get("content"))
    }

@router.post("/switch-model")
def switch_model(req: SwitchModelRequest, db: DBSession = Depends(get_db)):
    """POST /switch-model: Toggle active model configuration."""
    model_name = req.model.lower()
    if model_name not in ["ollama", "openai", "claude"]:
        raise HTTPException(status_code=400, detail="Invalid model. Choose from 'ollama', 'openai', or 'claude'.")
        
    config = db.query(AppConfig).filter(AppConfig.id == 1).first()
    if not config:
        config = AppConfig(id=1, active_model=model_name)
        db.add(config)
    else:
        config.active_model = model_name
        
    db.commit()
    return {"status": "success", "active_model": model_name}

@router.get("/config")
def get_config(db: DBSession = Depends(get_db)):
    """GET /config: Get active configuration and model status."""
    config = db.query(AppConfig).filter(AppConfig.id == 1).first()
    return {
        "active_model": config.active_model if config else "ollama",
        "rag_status": "active",
        "dataset": "Lenny Podcast Transcripts"
    }
