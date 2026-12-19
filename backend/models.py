from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Player(Base):
    __tablename__ = "players"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), default="Arjun Kumar")
    skill_level: Mapped[str] = mapped_column(String(40), default="Beginner")
    batting_hand: Mapped[str] = mapped_column(String(20), default="Right")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    sessions: Mapped[list["PracticeSession"]] = relationship(back_populates="player")
    plans: Mapped[list["TrainingPlan"]] = relationship(back_populates="player")


class PracticeSession(Base):
    __tablename__ = "practice_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)
    session_type: Mapped[str] = mapped_column(String(80))
    focus: Mapped[str] = mapped_column(String(120))
    duration_minutes: Mapped[int] = mapped_column(Integer)
    indicator_value: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)
    player: Mapped[Player] = relationship(back_populates="sessions")
    analysis: Mapped["VideoAnalysisResult | None"] = relationship(back_populates="session", uselist=False)


class VideoAnalysisResult(Base):
    __tablename__ = "video_analysis_results"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int | None] = mapped_column(ForeignKey("practice_sessions.id"), nullable=True)
    status: Mapped[str] = mapped_column(String(32))
    observations_json: Mapped[str] = mapped_column(Text, default="[]")
    measurements_json: Mapped[str] = mapped_column(Text, default="[]")
    frame_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    session: Mapped[PracticeSession | None] = relationship(back_populates="analysis")


class ChatConversation(Base):
    __tablename__ = "chat_conversations"

    id: Mapped[int] = mapped_column(primary_key=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)
    title: Mapped[str] = mapped_column(String(160), default="PlayIQ Coach chat")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    messages: Mapped[list["ChatMessage"]] = relationship(back_populates="conversation", cascade="all, delete-orphan")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    conversation_id: Mapped[int] = mapped_column(ForeignKey("chat_conversations.id"), index=True)
    role: Mapped[str] = mapped_column(String(20))
    content: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    conversation: Mapped[ChatConversation] = relationship(back_populates="messages")


class TrainingPlan(Base):
    __tablename__ = "training_plans"

    id: Mapped[int] = mapped_column(primary_key=True)
    player_id: Mapped[int] = mapped_column(ForeignKey("players.id"), index=True)
    focus: Mapped[str] = mapped_column(String(120))
    week_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    is_demo: Mapped[bool] = mapped_column(Boolean, default=False)
    player: Mapped[Player] = relationship(back_populates="plans")
    exercises: Mapped[list["CompletedExercise"]] = relationship(back_populates="plan", cascade="all, delete-orphan")


class CompletedExercise(Base):
    __tablename__ = "completed_exercises"

    id: Mapped[int] = mapped_column(primary_key=True)
    plan_id: Mapped[int] = mapped_column(ForeignKey("training_plans.id"), index=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text, default="")
    duration_minutes: Mapped[int] = mapped_column(Integer)
    day_of_week: Mapped[int] = mapped_column(Integer)
    difficulty: Mapped[str] = mapped_column(String(24), default="beginner")
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    plan: Mapped[TrainingPlan] = relationship(back_populates="exercises")
