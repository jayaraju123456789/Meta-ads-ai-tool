import httpx
from core.config import settings
from typing import Dict, Any, Optional

class MetaService:
    BASE_URL = "https://graph.facebook.com"
    
    def __init__(self):
        self.api_version = settings.META_API_VERSION
        self.app_id = settings.META_APP_ID
        self.app_secret = settings.META_APP_SECRET

    async def exchange_code_for_token(self, code: str, redirect_uri: str) -> Dict[str, Any]:
        """
        Exchange authorization code for a short-lived access token.
        """
        url = f"{self.BASE_URL}/{self.api_version}/oauth/access_token"
        params = {
            "client_id": self.app_id,
            "redirect_uri": redirect_uri,
            "client_secret": self.app_secret,
            "code": code
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()

    async def get_long_lived_token(self, short_lived_token: str) -> str:
        """
        Exchange short-lived token for a long-lived token (60 days).
        """
        url = f"{self.BASE_URL}/{self.api_version}/oauth/access_token"
        params = {
            "grant_type": "fb_exchange_token",
            "client_id": self.app_id,
            "client_secret": self.app_secret,
            "fb_exchange_token": short_lived_token
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            return data.get("access_token")

    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """
        Get basic user info from Meta.
        """
        url = f"{self.BASE_URL}/me"
        params = {
            "fields": "id,name,email",
            "access_token": access_token
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()

    async def get_ad_accounts(self, access_token: str) -> Dict[str, Any]:
        """
        Fetch ad accounts for the user.
        """
        url = f"{self.BASE_URL}/me/adaccounts"
        params = {
            "fields": "id,name,account_id,currency,account_status",
            "access_token": access_token
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()

meta_service = MetaService()
