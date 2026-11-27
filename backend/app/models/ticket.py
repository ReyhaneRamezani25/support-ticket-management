
from sqlalchemy import (
    Column, Integer, String, Text,
    DateTime, ForeignKey
)
from datetime import datetime

from app.database import Base


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=False)

    category = Column(String(100))

    priority = Column(String(30), default="Medium")

    status = Column(String(30), default="Open")

    created_by_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    assigned_to_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    created_at = Column(DateTime, default=datetime.utcnow)

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )
