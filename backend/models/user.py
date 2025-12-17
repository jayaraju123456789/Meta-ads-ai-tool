from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    hashed_password: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Meta specific fields
    meta_connected: bool = False
    meta_access_token: Optional[str] = None
    meta_ad_account_id: Optional[str] = None

class User(UserInDB):
    id: Optional[str] = Field(alias="_id", default=None)

class UserResponse(UserBase):
    id: str
    is_active: bool
    meta_connected: bool = False
    
    class Config:
        from_attributes = True
