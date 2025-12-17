# Meta App Setup Guide

## Getting Your Real Meta App ID

Follow these steps to get your actual Meta App ID:

### Step 1: Go to Meta Developers Dashboard
1. Visit: https://developers.facebook.com/
2. Log in or create a Facebook account if you don't have one

### Step 2: Create or Select App
1. Click "My Apps" in the top menu
2. Click "Create App" (if new) or select existing app
3. Choose app type: "Business"
4. Fill in app details:
   - App Name: "Meta Ads AI Tool" (or your choice)
   - App Purpose: Select your purpose
   - Email: Your email address

### Step 3: Get App Credentials
1. Go to Settings → Basic
2. You'll see:
   - **App ID** ← Copy this (numeric, like: 123456789012345)
   - **App Secret** ← Copy this (alphanumeric, like: a1b2c3d4e5f6g7h8i9j0)

### Step 4: Add Marketing API Product
1. Click "+ Add Product" 
2. Find "Marketing API"
3. Click "Set Up" or "Add"

### Step 5: Configure OAuth
1. Go to Settings → Basic → Your app ID
2. Go to Settings → Basic → App Domains
3. Add: localhost (for development)
4. Go to Products → Marketing API → Tools
5. Under "OAuth Client Redirect URIs", add:
   - http://localhost:3000/api/meta/callback

### Step 6: Verify Your Setup
Your `.env.local` should look like:
```
META_APP_ID=123456789012345
META_APP_SECRET=a1b2c3d4e5f6g7h8i9j0abcdefghijk
META_REDIRECT_URI=http://localhost:3000/api/meta/callback
```

## What Your IDs Look Like

### Valid Meta App ID (numeric, usually 15 digits)
❌ 1234567890 (WRONG - only 10 digits)
❌ abc123def (WRONG - contains letters)
✅ 123456789012345 (CORRECT - 15 digits)
✅ 9876543210 (CORRECT - numeric)

### Valid Meta App Secret (alphanumeric)
❌ abc123 (WRONG - too short)
✅ a1b2c3d4e5f6g7h8i9j0abcdefghijk (CORRECT - long string)

## Troubleshooting

### Error: "Invalid app ID"
- Check you're using the numeric App ID from Settings → Basic
- Not the App Name
- Not a test app ID
- Has at least 10 digits

### Error: "Invalid redirect URI"
- Must match exactly what's in your `.env.local`
- Configure in Meta Dashboard Settings → Basic
- Must use http://localhost for development (not https)

### Can't Find App ID
- Make sure you created a Business app (not test app)
- Check in Settings → Basic
- You should see 2 things:
  1. App ID (numeric)
  2. App Secret (alphanumeric)

## Next Steps

1. Get your real Meta App ID from above steps
2. Update `.env.local`:
   ```
   META_APP_ID=your-actual-app-id
   META_APP_SECRET=your-actual-app-secret
   ```
3. Save and restart dev server:
   ```bash
   npm run dev
   ```
4. Try connecting to Facebook again
