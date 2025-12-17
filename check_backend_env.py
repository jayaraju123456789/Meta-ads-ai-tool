import sys
sys.path.insert(0, 'c:\\Users\\jaira\\meta-ads-ai-tool\\backend')

from core.config import settings

print("=" * 60)
print("Backend Environment Variables Check")
print("=" * 60)
print(f"GOOGLE_CLIENT_ID: {settings.GOOGLE_CLIENT_ID}")
print(f"GOOGLE_CLIENT_ID length: {len(settings.GOOGLE_CLIENT_ID)}")
print(f"GOOGLE_SECRET: {settings.GOOGLE_SECRET[:20]}..." if settings.GOOGLE_SECRET else "GOOGLE_SECRET: (empty)")
print(f"META_APP_ID: {settings.META_APP_ID}")
print(f"META_REDIRECT_URI: {settings.META_REDIRECT_URI}")
print(f"MONGODB_URI: {settings.MONGODB_URI}")
print("=" * 60)

# Expected Google Client ID
expected_id = "208334012929-qcq71f1vucpq6f95v5ujab3aq4a6a7l8.apps.googleusercontent.com"
if settings.GOOGLE_CLIENT_ID == expected_id:
    print("✅ GOOGLE_CLIENT_ID matches expected value!")
else:
    print("❌ GOOGLE_CLIENT_ID does NOT match!")
    print(f"   Expected: {expected_id}")
    print(f"   Got:      {settings.GOOGLE_CLIENT_ID}")
