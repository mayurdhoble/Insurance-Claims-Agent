from sqlalchemy import Column, Integer, String, DateTime, Text, Float
from sqlalchemy.sql import func
from database import Base


class Claim(Base):
    __tablename__ = "claims"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    status = Column(String, default="processing")  # processing | completed | failed

    # Full LLM output stored as JSON strings
    extracted_fields = Column(Text, nullable=True)
    missing_fields = Column(Text, nullable=True)
    recommended_route = Column(String, nullable=True)
    reasoning = Column(Text, nullable=True)

    # Denormalised quick-access columns
    policy_number = Column(String, nullable=True)
    policyholder_name = Column(String, nullable=True)
    estimated_damage = Column(Float, nullable=True)
    claim_type = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
