from fastapi import APIRouter, Depends, HTTPException, Body
from typing import List
from core.database import get_database
from routers.meta import get_current_user
from models.campaign import CampaignCreate, CampaignResponse, CampaignInDB
from services.meta_service import meta_service
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=CampaignResponse)
async def create_campaign(
    campaign_in: CampaignCreate,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a campaign locally and on Meta.
    """
    if not current_user.get("meta_access_token"):
        raise HTTPException(status_code=400, detail="Meta account not connected")
        
    # TODO: Call Meta API to create campaign
    # meta_response = await meta_service.create_campaign(...)
    # meta_campaign_id = meta_response["id"]
    meta_campaign_id = "mock_meta_id_123" # Mock for now
    
    new_campaign = CampaignInDB(
        **campaign_in.dict(),
        user_id=str(current_user["_id"]),
        meta_campaign_id=meta_campaign_id
    )
    
    db = await get_database()
    result = await db.campaigns.insert_one(new_campaign.dict())
    
    return CampaignResponse(
        id=str(result.inserted_id),
        **new_campaign.dict()
    )

@router.get("/", response_model=List[CampaignResponse])
async def get_campaigns(current_user: dict = Depends(get_current_user)):
    """
    Get all campaigns for the user.
    """
    db = await get_database()
    cursor = db.campaigns.find({"user_id": str(current_user["_id"])})
    campaigns = await cursor.to_list(length=100)
    
    return [
        CampaignResponse(id=str(c["_id"]), **c)
        for c in campaigns
    ]
