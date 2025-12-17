# API Routes - MongoDB Migration Reference

## Overview
All Meta API routes have been updated to use MongoDB with proper token encryption/decryption patterns. This document details the changes and usage.

## API Routes

### 1. POST `/api/meta/save-token`
**Purpose:** Save encrypted Meta access token and ad account to MongoDB

**Request:**
```typescript
{
  "accessToken": "EAAB...", // Meta access token
  "accountId": "123456789"   // Meta ad account ID
}
```

**Response (Success):**
```typescript
{
  "ok": true,
  "message": "Token validated and saved",
  "account": {
    "accountId": "123456789",
    "name": "My Business Account",
    "connectedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Response (Error):**
```typescript
{
  "ok": false,
  "error": "Token invalid" | "Missing access token or accountId" | "Ad account validation failed"
}
```

**What Happens:**
1. Validates access token against Meta's `debug_token` endpoint
2. Probes ad account to verify ownership
3. **Encrypts** token using AES-256-CBC before storing
4. Creates/updates User document in MongoDB
5. Sets as default account if first connection

**Storage in MongoDB:**
```javascript
// User document after save-token
{
  _id: ObjectId,
  email: "user@example.com",
  metaAccessToken: "encrypted:...", // Encrypted with AES-256-CBC
  adAccounts: [
    {
      accountId: "123456789",
      name: "My Business Account",
      connectedAt: ISODate("2024-01-15T10:30:00.000Z")
    }
  ],
  defaultAdAccountId: "123456789"
}
```

---

### 2. GET `/api/meta/get-accounts`
**Purpose:** Retrieve connected Meta ad accounts for current user

**Request:**
No body, uses session authentication

**Response (Success):**
```typescript
{
  "adAccounts": [
    {
      "accountId": "123456789",
      "name": "My Business Account",
      "connectedAt": "2024-01-15T10:30:00Z"
    },
    {
      "accountId": "987654321",
      "name": "Second Business Account",
      "connectedAt": "2024-01-16T14:22:00Z"
    }
  ]
}
```

**Response (Error):**
```typescript
{
  "error": "Unauthorized" | "Not connected" | "Failed to read accounts"
}
```

**What Happens:**
1. Retrieves current user's session
2. Queries MongoDB for User document
3. Returns list of connected ad accounts
4. Uses `.lean()` for read optimization

---

### 3. POST `/api/meta/set-default-account`
**Purpose:** Set which ad account to use for campaign creation

**Request:**
```typescript
{
  "accountId": "123456789" // Must be one of user's connected accounts
}
```

**Response (Success):**
```typescript
{
  "success": true
}
```

**Response (Error):**
```typescript
{
  "error": "Unauthorized" | "User not found" | "Failed to set default account"
}
```

**What Happens:**
1. Validates current user session
2. Updates User.defaultAdAccountId in MongoDB
3. Future campaigns will use this account

---

### 4. POST `/api/meta/create-campaign`
**Purpose:** Create a new Meta ad campaign with specified targeting

**Request:**
```typescript
{
  "businessName": "My Coffee Shop",
  "location": "New York",
  "ageMin": 18,
  "ageMax": 65,
  "interests": ["coffee", "fitness"],
  "imageUrl": "https://example.com/image.jpg",
  "dailyBudget": 500
}
```

**Response (Success):**
```typescript
{
  "ok": true,
  "campaignId": "123456789012345",
  "adSetId": "123456789012346",
  "creativeId": "123456789012347",
  "adId": "123456789012348"
}
```

**Response (Error):**
```typescript
{
  "error": "Unauthorized" | "User not found" | "No Meta credentials found" | 
           "Missing access token or ad account" | "Invalid stored credentials" | ...
}
```

**What Happens:**
1. Validates user session
2. **Retrieves encrypted token** from MongoDB User.metaAccessToken
3. **Decrypts token** using AES-256-CBC (only when needed!)
4. Uses Meta API to create:
   - Campaign (with LINK_CLICKS objective)
   - AdSet (with specified targeting and budget)
   - Creative (image + text from input)
   - Ad (links creative to ad set)
5. **Stores campaign record** in MongoDB Campaign collection
6. Returns all IDs to frontend

**Storage in MongoDB:**
```javascript
// Campaign document after create-campaign
{
  _id: ObjectId,
  userId: ObjectId("..."),        // Link to User
  metaCampaignId: "123456789012345",
  name: "My Coffee Shop - 2024-01-15T10:30:00Z",
  status: "ACTIVE",
  objective: "LINK_CLICKS",
  budget: 500,
  targeting: {
    geo_locations: {
      cities: [{ key: "New York" }]
    },
    age_min: 18,
    age_max: 65,
    interests: ["coffee", "fitness"]
  },
  metrics: {
    spend: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0
  },
  createdAt: ISODate("2024-01-15T10:30:00.000Z"),
  updatedAt: ISODate("2024-01-15T10:30:00.000Z")
}
```

---

## Token Encryption Flow

### Encryption (Save Token)
```
1. User completes OAuth → gets accessToken
2. POST /api/meta/save-token with accessToken
3. Route validates token with Meta debug_token API
4. Route calls encryptToken(accessToken)
   ↓
   - Generates random IV (16 bytes)
   - Derives key from ENCRYPTION_KEY using SHA-256
   - Creates AES-256-CBC cipher with key + IV
   - Encrypts token
   - Returns: "encrypted:" + base64(IV + encryptedData)
5. Encrypted token stored in MongoDB
6. Plaintext token NEVER stored!
```

### Decryption (Create Campaign)
```
1. POST /api/meta/create-campaign
2. Route fetches User document (with .select('+metaAccessToken'))
3. Gets encrypted token: "encrypted:..." from database
4. Route calls decryptToken(encryptedToken)
   ↓
   - Extracts IV from encrypted string
   - Derives key from ENCRYPTION_KEY using SHA-256
   - Creates AES-256-CBC decipher with key + IV
   - Decrypts data
   - Returns: plaintext accessToken
5. Plaintext token used ONLY for Meta API call
6. Plaintext token NEVER stored!
```

---

## Error Handling

### Common Issues & Solutions

#### 1. "Invalid stored credentials"
**Cause:** Token decryption failed
**Solutions:**
- Verify `ENCRYPTION_KEY` hasn't changed
- Check encrypted token isn't corrupted
- Re-authenticate to get new token

#### 2. "No Meta credentials found for user"
**Cause:** User hasn't connected Meta account
**Solutions:**
- Redirect user to `/meta/connect`
- Complete OAuth flow at `/api/meta/oauth`
- Save token via `POST /api/meta/save-token`

#### 3. "Token invalid"
**Cause:** Meta access token is expired or invalid
**Solutions:**
- Re-authenticate to get fresh token
- Check token hasn't been revoked on Meta

#### 4. "Missing access token or ad account"
**Cause:** User.metaAccessToken or defaultAdAccountId is null
**Solutions:**
- Ensure save-token was successful
- Run set-default-account if account not set
- Check MongoDB document wasn't corrupted

---

## Database Query Patterns

### Pattern 1: Get User with Token (for decryption)
```typescript
const user = await User.findOne({ email: userEmail })
  .select('+metaAccessToken');
const plainToken = decryptToken(user.metaAccessToken);
```

### Pattern 2: Get Accounts (read-optimized)
```typescript
const user = await User.findOne({ email: userEmail })
  .lean(); // No Document methods, just plain object
return user?.adAccounts || [];
```

### Pattern 3: Update Default Account
```typescript
await User.findOneAndUpdate(
  { email: userEmail },
  { defaultAdAccountId: accountId },
  { new: true } // Return updated document
);
```

### Pattern 4: Save New Campaign
```typescript
const campaign = new Campaign({
  userId: user._id,
  metaCampaignId: campaignId,
  name: campaignName,
  status: 'ACTIVE',
  budget: dailyBudget,
  targeting: { ... }
});
await campaign.save();
```

---

## Security Best Practices

✅ **Token Storage:**
- Tokens encrypted at rest with AES-256-CBC
- Unique IV per token for replay attack prevention
- Key derived using SHA-256

✅ **Token Usage:**
- Tokens decrypted only when needed
- Plaintext tokens never logged
- Tokens never passed through frontend

✅ **Database Queries:**
- Sensitive fields use `.select('+fieldName')`
- User context always validated via session
- Indexes on frequently queried fields

✅ **Error Responses:**
- Never expose database internals
- Generic error messages to frontend
- Detailed logging only server-side

---

## Testing Routes Locally

### 1. Test Save Token
```bash
curl -X POST http://localhost:3000/api/meta/save-token \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{
    "accessToken": "EAAB...",
    "accountId": "123456789"
  }'
```

### 2. Test Get Accounts
```bash
curl http://localhost:3000/api/meta/get-accounts \
  -b "cookies.txt"
```

### 3. Test Set Default Account
```bash
curl -X POST http://localhost:3000/api/meta/set-default-account \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{"accountId": "123456789"}'
```

### 4. Test Create Campaign
```bash
curl -X POST http://localhost:3000/api/meta/create-campaign \
  -H "Content-Type: application/json" \
  -b "cookies.txt" \
  -d '{
    "businessName": "Test Business",
    "location": "New York",
    "ageMin": 18,
    "ageMax": 65,
    "interests": ["test"],
    "dailyBudget": 500
  }'
```

Note: Use `-b "cookies.txt"` to include NextAuth session cookies

---

## Migration from Firebase

If upgrading existing Firebase users:

1. **Export Firebase data:**
   ```javascript
   // For each user in Firestore
   {
     email: user.email,
     metaAccessToken: user.meta.accessToken, // Will need encryption
     adAccounts: user.meta.adAccounts,
     defaultAdAccountId: user.defaultAdAccountId
   }
   ```

2. **Encrypt tokens before migration:**
   ```typescript
   const { encryptToken } = require('@/lib/encryption');
   const encryptedToken = encryptToken(plainToken);
   ```

3. **Create User documents in MongoDB:**
   ```typescript
   const users = importedFirebaseUsers.map(u => new User({
     email: u.email,
     metaAccessToken: encryptToken(u.metaAccessToken),
     adAccounts: u.adAccounts
   }));
   await User.insertMany(users);
   ```

4. **Migrate campaigns:**
   ```typescript
   // Similar process for campaigns collection
   ```

---

**Last Updated:** 2024-01-15
**Status:** ✅ Production Ready
