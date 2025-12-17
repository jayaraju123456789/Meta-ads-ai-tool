from fastapi import APIRouter, Depends, HTTPException, Body
from core.database import get_database
from core.security import oauth2_scheme
from services.meta_service import meta_service
from jose import jwt
from core.config import settings
from models.user import User

router = APIRouter()

async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Could not validate credentials")
    except Exception:
        raise HTTPException(status_code=401, detail="Could not validate credentials")
        
    db = await get_database()
    user = await db.users.find_one({"email": email})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/auth-url")
async def get_auth_url():
    """
    Generate Facebook OAuth URL for user authorization.
    """
    from urllib.parse import urlencode
    
    params = {
        "client_id": settings.META_APP_ID,
        "redirect_uri": "http://localhost:3000/api/auth/callback/meta",
        "scope": "ads_management,ads_read",
        "response_type": "code"
    }
    
    auth_url = f"https://www.facebook.com/{settings.META_API_VERSION}/dialog/oauth?{urlencode(params)}"
    return {"auth_url": auth_url}

@router.post("/connect")
async def connect_meta_account(
    code: str = Body(..., embed=True),
    redirect_uri: str = Body(..., embed=True),
    current_user: dict = Depends(get_current_user)
):
    """
    Exchange code for token, get long-lived token, and save to user profile.
    """
    try:
        # 1. Exchange code for short-lived token
        token_data = await meta_service.exchange_code_for_token(code, redirect_uri)
        short_lived_token = token_data.get("access_token")
        
        # 2. Exchange for long-lived token
        long_lived_token = await meta_service.get_long_lived_token(short_lived_token)
        
        # 3. Save to database and set meta_connected flag
        db = await get_database()
        await db.users.update_one(
            {"_id": current_user["_id"]},
            {"$set": {
                "meta_access_token": long_lived_token,
                "meta_connected": True
            }}
        )
        
        return {"status": "success", "message": "Meta account connected successfully"}
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/status")
async def get_meta_status(current_user: dict = Depends(get_current_user)):
    """
    Check if user has connected their Meta account.
    """
    return {
        "connected": current_user.get("meta_connected", False),
        "has_token": bool(current_user.get("meta_access_token"))
    }

@router.post("/disconnect")
async def disconnect_meta_account(current_user: dict = Depends(get_current_user)):
    """
    Disconnect Meta account by removing credentials.
    """
    db = await get_database()
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {
            "meta_access_token": None,
            "meta_ad_account_id": None,
            "meta_connected": False
        }}
    )
    
    return {"status": "success", "message": "Meta account disconnected"}

@router.get("/ad-accounts")
async def get_ad_accounts(current_user: dict = Depends(get_current_user)):
    """
    Get list of ad accounts for the connected user.
    """
    if not current_user.get("meta_access_token"):
        raise HTTPException(status_code=400, detail="Meta account not connected")
        
    try:
        data = await meta_service.get_ad_accounts(current_user["meta_access_token"])
        return data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
