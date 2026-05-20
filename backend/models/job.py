from sqlalchemy import Column, String, JSON, DateTime, ForeignKey, func, Text
from sqlalchemy.orm import relationship
from db.database import Base
import uuid

class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    workflow_id = Column(String, ForeignKey("workflows.id"), nullable=False)
    status = Column(String, default="pending", index=True)
    input_data = Column(JSON, nullable=True)
    output_data = Column(Text, nullable=True)
    error = Column(Text, nullable=True)
    credits_used = Column(String, default="1")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="jobs")
    workflow = relationship("Workflow", back_populates="jobs")