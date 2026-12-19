from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.config import get_settings
from backend.models import ChatConversation, ChatMessage, PracticeSession, Player
from backend.rag import retrieve_cricket_context
from backend.schemas import ChatRequest


def _player_history(db: Session, player: Player) -> str:
    sessions = list(db.scalars(
        select(PracticeSession)
        .where(PracticeSession.player_id == player.id)
        .order_by(PracticeSession.created_at.desc())
        .limit(5)
    ))
    if not sessions:
        return "No practice-session history is available yet."
    return "\n".join(
        f"- {item.session_type}: {item.focus}; {item.duration_minutes} minutes"
        + (" (demo data)" if item.is_demo else "")
        for item in sessions
    )


def generate_coach_reply(db: Session, player: Player, request: ChatRequest) -> dict:
    settings = get_settings()
    if not settings.gemini_api_key:
        raise RuntimeError("The AI coach is not configured. Add GEMINI_API_KEY to backend/.env.")
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI
    except ImportError as error:
        raise RuntimeError("The Gemini integration is missing. Install backend/requirements.txt.") from error

    context, sources = retrieve_cricket_context(request.message)
    history = _player_history(db, player)
    conversation = ChatConversation(player_id=player.id, title=request.message[:150])
    db.add(conversation)
    db.flush()
    for message in request.history[-10:]:
        db.add(ChatMessage(conversation_id=conversation.id, role=message.role, content=message.content))
    db.add(ChatMessage(conversation_id=conversation.id, role="user", content=request.message))

    prompt = f"""You are PlayIQ Coach, an encouraging cricket batting fundamentals assistant for an amateur player.
Answer using the supplied cricket knowledge only. If the context does not support a technical claim, say so and ask the player to consult a qualified coach. Give practical, safe beginner-level suggestions. Never claim pose landmarks prove complete technique or professional performance.
Player practice history:
{history}

Retrieved cricket knowledge:
{context}

Recent conversation:
{chr(10).join(f"{message.role}: {message.content}" for message in request.history[-6:])}

Player question: {request.message}

Give a concise, specific answer. When helpful, connect advice to their recorded history and distinguish demo records from real analyzed sessions."""
    model = ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
        temperature=0.35,
    )
    response = model.invoke(prompt)
    reply = response.content if isinstance(response.content, str) else str(response.content)
    db.add(ChatMessage(conversation_id=conversation.id, role="assistant", content=reply))
    db.commit()
    return {"reply": reply, "sources": sources, "conversation_id": conversation.id, "mode": "grounded"}
