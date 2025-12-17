from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class CampaignBase(BaseModel):
    name: str
    status: str = "PAUSED"
    objective: str = "OUTCOME_TRAFFIC"
    daily_budget: Optional[int] = None
    lifetime_budget: Optional[int] = None

class CampaignCreate(CampaignBase):
    ad_account_id: str

class CampaignInDB(CampaignBase):
    user_id: str
    meta_campaign_id: Optional[str] = None
    ad_account_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    insights: Optional[Dict[str, Any]] = {}

class Campaign(CampaignInDB):
    id: Optional[str] = Field(alias="_id", default=None)

class CampaignResponse(CampaignBase):
    id: str
    meta_campaign_id: Optional[str]
    insights: Optional[Dict[str, Any]]
    
    class Config:
        from_attributes = True
