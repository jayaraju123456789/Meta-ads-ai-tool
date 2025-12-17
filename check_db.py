import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def check_users():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client.meta_ads_tool
    users = await db.users.find().to_list(100)
    print(f"Found {len(users)} users:")
    for user in users:
        print(f"Email: {user.get('email')}, Active: {user.get('is_active')}")

if __name__ == "__main__":
    asyncio.run(check_users())
