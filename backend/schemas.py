from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class ClaimResponse(BaseModel):
    id: int
    filename: str
    status: str
    extracted_fields: Optional[Dict[str, Any]] = None
    missing_fields: Optional[List[str]] = None
    recommended_route: Optional[str] = None
    reasoning: Optional[str] = None
    policy_number: Optional[str] = None
    policyholder_name: Optional[str] = None
    estimated_damage: Optional[float] = None
    claim_type: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
