from sqlalchemy import Column, String, Integer, DateTime, func
from sqlalchemy.orm import relationship
from db.database import Base
import uuid

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=True)
    credits = Column(Integer, default=100)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    workflows = relationship("Workflow", back_populates="user")
    jobs = relationship("Job", back_populates="user")