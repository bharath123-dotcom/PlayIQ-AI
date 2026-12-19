from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from backend.models import Player, PracticeSession


def get_or_create_demo_player(db: Session) -> Player:
    player = db.scalar(select(Player).order_by(Player.id).limit(1))
    if player is None:
        player = Player(name="Arjun Kumar", skill_level="Beginner", batting_hand="Right")
        db.add(player)
        db.flush()
    return player


def seed_demo_sessions(db: Session) -> None:
    player = get_or_create_demo_player(db)
    count = db.scalar(select(PracticeSession.id).where(PracticeSession.is_demo.is_(True)).limit(1))
    if count is not None:
        db.commit()
        return
    now = datetime.now(timezone.utc)
    examples = [
        ("Net session", "Front-foot drive", 42, 78, 6),
        ("Shadow batting", "Head position", 28, 82, 4),
        ("Net session", "Shot selection", 56, 86, 2),
        ("Video review", "Balance", 35, 84, 0),
    ]
    for session_type, focus, duration, indicator, days_ago in examples:
        db.add(PracticeSession(
            player_id=player.id,
            session_type=session_type,
            focus=focus,
            duration_minutes=duration,
            indicator_value=indicator,
            is_demo=True,
            created_at=now - timedelta(days=days_ago),
        ))
    db.commit()


def dashboard_summary(db: Session) -> dict:
    player = get_or_create_demo_player(db)
    month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_sessions = list(db.scalars(
        select(PracticeSession)
        .where(PracticeSession.player_id == player.id, PracticeSession.created_at >= month_start)
        .order_by(PracticeSession.created_at.desc())
    ))
    most_recent = month_sessions[0] if month_sessions else None
    return {
        "player_name": player.name,
        "skill_level": player.skill_level,
        "sessions_this_month": len(month_sessions),
        "training_minutes_this_month": sum(item.duration_minutes for item in month_sessions),
        "latest_indicator": most_recent.indicator_value if most_recent else None,
        "current_focus": "Front-foot commitment",
        "sessions": month_sessions[:5],
        "is_demo": any(item.is_demo for item in month_sessions),
    }


def progress_summary(db: Session) -> dict:
    player = get_or_create_demo_player(db)
    history = list(db.scalars(
        select(PracticeSession)
        .where(PracticeSession.player_id == player.id)
        .order_by(PracticeSession.created_at.desc())
    ))
    return {
        "player_id": player.id,
        "session_count": len(history),
        "training_minutes": sum(item.duration_minutes for item in history),
        "sessions": history,
        "is_demo": any(item.is_demo for item in history),
    }
