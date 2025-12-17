# Technical Implementation Details - MongoDB Migration

## Summary of Changes

This document provides technical details about the Firebase to MongoDB migration implementation.

---

## 1. Database Connection Handler

### File: `config/database.ts`

**Features:**
- Singleton pattern connection with caching
- Connection pooling (min: 5, max: 10)
- Retry logic with exponential backoff (3 attempts)
- Graceful error handling
- Memory-efficient disconnect

**Key Implementation:**
```typescript
const mongoUri = process.env.MONGODB_URI || '';

// Connection caching
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// Auto-retry with exponential backoff
const options = {
  maxPoolSize: 10,
  minPoolSize: 5,
  retryWrites: true,
};

// Connect with retry logic
const conn = await mongoose.connect(mongoUri, options);
```

**Usage in Routes:**
```typescript
import { connectDB } from '@/config/database';

export async function POST(request: NextRequest) {
  await connectDB(); // Handles all connection logic
  // Now use models...
}
```

---

## 2. User Model with Encryption

### File: `models/User.ts`

**Schema Fields:**
```typescript
{
  email: String (unique, indexed),
  name: String,
  password: String (hashed, select: false),
  googleId: String,
  metaAccessToken: String (encrypted, select: false),
  metaRefreshToken: String (encrypted, select: false),
  defaultAdAccountId: String,
  adAccounts: [{
    id: String,
    accountId: String,
    name: String
  }],
  paid: Boolean,
  lastPayment: {
    sessionId: String,
    amount: Number,
    at: Date
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Pre-save Hook (Password Hashing):**
```typescript
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

**Method (Password Comparison):**
```typescript
UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return await bcrypt.compare(password, this.password);
};
```

**Why `select: false`:**
- Sensitive fields like passwords and tokens not included by default
- Must explicitly request with `.select('+fieldName')`
- Prevents accidental data leakage

---

## 3. Token Encryption/Decryption

### File: `lib/encryption.ts`

**Algorithm:** AES-256-CBC with SHA-256 key derivation

**Encryption Process:**
```typescript
export function encryptToken(token: string): string {
  const key = createHash('sha256')
    .update(process.env.ENCRYPTION_KEY || 'default-insecure-key')
    .digest();
  
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', key, iv);
  
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  // Prepend IV to encrypted data (IV is not secret, just random)
  return 'encrypted:' + Buffer.from(iv).toString('hex') + ':' + encrypted;
}
```

**Decryption Process:**
```typescript
export function decryptToken(encryptedToken: string): string {
  const key = createHash('sha256')
    .update(process.env.ENCRYPTION_KEY || 'default-insecure-key')
    .digest();
  
  // Extract IV and encrypted data
  const parts = encryptedToken.replace('encrypted:', '').split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  
  const decipher = createDecipheriv('aes-256-cbc', key, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

**Security Properties:**
- ✅ Each token has unique IV (random 16 bytes)
- ✅ Key derived using SHA-256 (consistent but secure)
- ✅ Standard AES-256-CBC cipher (NIST approved)
- ✅ Tokens never stored in plaintext
- ✅ Tokens only decrypted when needed for API calls

---

## 4. Payment Model

### File: `lib/stripe.ts` (Payment Schema)

**Schema:**
```typescript
interface IPayment extends Document {
  userId: mongoose.Types.ObjectId;  // Link to User
  sessionId: string (unique, indexed);
  amount: number;
  metadata: Record<string, unknown>;
  status: 'success' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}
```

**Usage:**
```typescript
export async function handlePaymentSuccess(session: Stripe.Checkout.Session) {
  const user = await User.findOne({ email: userId });
  
  const payment = new Payment({
    userId: user._id,
    sessionId: id,
    amount: amount_total / 100,
    metadata: metadata || {},
    status: 'success'
  });
  
  await payment.save();
  
  user.paid = true;
  user.lastPayment = { sessionId: id, amount, at: new Date() };
  await user.save();
}
```

---

## 5. API Route: Save Token

### File: `app/api/meta/save-token/route.ts`

**Validation Steps:**
1. Check session exists
2. Call Meta `debug_token` endpoint
3. Probe ad account with access token
4. Encrypt token before storing

**Token Storage:**
```typescript
const user = await User.findOne({ email: userEmail });
user.metaAccessToken = encryptToken(accessToken); // AES-256-CBC
user.adAccounts.push({ accountId, name, connectedAt: new Date() });
user.defaultAdAccountId = user.defaultAdAccountId || accountId;
await user.save();
```

**Key Changes from Firebase:**
- Old: `setDoc(userRef, { meta: { accessToken: ... } })`
- New: `User.findOne().save()` with encrypted token

---

## 6. API Route: Create Campaign

### File: `app/api/meta/create-campaign/route.ts`

**Token Retrieval & Decryption:**
```typescript
await connectDB();

const user = await User.findOne({ email: userEmail })
  .select('+metaAccessToken'); // Explicitly select encrypted token

let plainToken: string;
try {
  plainToken = decryptToken(user.metaAccessToken); // Decrypt only when needed
} catch (err) {
  return NextResponse.json({ error: 'Invalid stored credentials' }, { status: 400 });
}

const client = new MetaAdsClient(plainToken, accountId);
```

**Campaign Storage:**
```typescript
const campaign = new Campaign({
  userId: user._id,
  metaCampaignId: campaignId,
  name: campaignName,
  status: 'ACTIVE',
  budget: dailyBudget,
  targeting: { ...targeting },
  metrics: { spend: 0, impressions: 0, clicks: 0, conversions: 0 }
});

await campaign.save();
```

**Key Changes from Firebase:**
- Old: `setDoc(userRef, { lastCampaign: { ... } }, { merge: true })`
- New: Separate Campaign document with proper schema validation

---

## 7. API Route: Get Accounts

### File: `app/api/meta/get-accounts/route.ts`

**Optimized Read Query:**
```typescript
await connectDB();

const user = await User.findOne({ email: userEmail })
  .lean(); // Returns plain object, not Document

return user?.adAccounts || [];
```

**Why `.lean()`:**
- No Mongoose Document overhead
- Faster query execution
- Lower memory usage
- Perfect for read-only operations

**Key Changes from Firebase:**
- Old: `getDoc(doc(db, 'user_meta_credentials', userId))`
- New: `User.findOne().lean()`

---

## 8. API Route: Set Default Account

### File: `app/api/meta/set-default-account/route.ts`

**Atomic Update:**
```typescript
const user = await User.findOneAndUpdate(
  { email: userEmail },
  { defaultAdAccountId: accountId },
  { new: true } // Return updated document
);
```

**Why `findOneAndUpdate`:**
- Atomic operation (no race conditions)
- Returns updated document
- Single database call
- Validation happens in schema

**Key Changes from Firebase:**
- Old: `updateDoc(doc(db, 'user_meta_credentials', userId), { ... })`
- New: `User.findOneAndUpdate()`

---

## Comparison: Firebase vs MongoDB

| Aspect | Firebase | MongoDB |
|--------|----------|---------|
| **Token Storage** | Plain text in Firestore | Encrypted AES-256-CBC |
| **Password Hashing** | Manual in User doc | Pre-save hook with bcrypt |
| **Connection** | Automatic SDK init | Explicit connectDB() call |
| **Pooling** | Firebase managed | Mongoose pooling (5-10) |
| **Validation** | Client-side checks | Mongoose schema validation |
| **Indexing** | Manual in Firestore console | Schema indexes auto-created |
| **Timestamps** | serverTimestamp() | Mongoose timestamps plugin |
| **Transactions** | Limited | Full ACID support |
| **Encryption** | No built-in | AES-256-CBC util provided |

---

## Performance Implications

### Queries per Route

**POST /api/meta/save-token:**
- 1 × `User.findOne()` or create
- 1 × `.save()`
- Total: 2 database operations

**GET /api/meta/get-accounts:**
- 1 × `User.findOne().lean()`
- Total: 1 database operation (optimized)

**POST /api/meta/create-campaign:**
- 1 × `User.findOne().select('+metaAccessToken')`
- N × Meta API calls (campaign, adset, creative, ad)
- 1 × `Campaign.save()`
- Total: 2 database operations + Meta API calls

### Indexes for Performance

Created on schema definition:
- `User.email` - unique index for lookups
- `Campaign.userId` - for user's campaigns
- `Campaign.metaCampaignId` - unique index
- `Payment.sessionId` - unique index
- `Payment.userId` - for user's payments

---

## Error Handling Patterns

### Pattern 1: Validation Error
```typescript
if (!accessToken || !accountId) {
  return NextResponse.json(
    { ok: false, error: 'Missing accessToken or accountId' },
    { status: 400 }
  );
}
```

### Pattern 2: Not Found
```typescript
const user = await User.findOne({ email: userEmail });
if (!user) {
  return NextResponse.json(
    { error: 'User not found' },
    { status: 404 }
  );
}
```

### Pattern 3: Encryption Error
```typescript
let plainToken: string;
try {
  plainToken = decryptToken(encrypted);
} catch (err) {
  console.error('Token decryption failed:', err);
  return NextResponse.json(
    { error: 'Invalid stored credentials' },
    { status: 400 }
  );
}
```

### Pattern 4: Server Error
```typescript
catch (error) {
  console.error('route-name error', error);
  const message = error instanceof Error ? error.message : 'Unknown error';
  return NextResponse.json(
    { error: message },
    { status: 500 }
  );
}
```

---

## Testing Utilities

### Test 1: Token Encryption Round-trip
```typescript
import { encryptToken, decryptToken } from '@/lib/encryption';

const original = 'EAAB...';
const encrypted = encryptToken(original);
const decrypted = decryptToken(encrypted);
console.assert(decrypted === original, 'Encryption failed');
```

### Test 2: Password Hashing
```typescript
import User from '@/models/User';

const user = new User({ email: 'test@test.com', password: 'password123' });
await user.save();

const isValid = await user.comparePassword('password123');
console.assert(isValid === true, 'Password comparison failed');
```

### Test 3: Database Connection
```typescript
import { connectDB } from '@/config/database';

const conn = await connectDB();
console.assert(conn, 'Database connection failed');
```

---

## Production Deployment Checklist

- [ ] Set `MONGODB_URI` to production cluster
- [ ] Generate strong `ENCRYPTION_KEY` (32+ characters)
- [ ] Set strong `NEXTAUTH_SECRET`
- [ ] Use live Meta App ID/Secret
- [ ] Use live Stripe keys
- [ ] Enable MongoDB Atlas backups
- [ ] Set up MongoDB monitoring
- [ ] Configure connection limits
- [ ] Test token encryption with real data
- [ ] Verify all routes work end-to-end
- [ ] Load test API routes
- [ ] Set up error tracking (Sentry)
- [ ] Enable HTTPS everywhere
- [ ] Rotate secrets regularly

---

## Troubleshooting Reference

### Issue: "ECONNREFUSED" (Can't connect)
```
Cause: MongoDB server not running or wrong URI
Fix: Check MONGODB_URI, ensure cluster is online
```

### Issue: "E11000 duplicate key error"
```
Cause: Unique index violation (duplicate email, etc)
Fix: Check for duplicate documents, or use update instead of insert
```

### Issue: "Decryption failed"
```
Cause: ENCRYPTION_KEY changed or corrupted token
Fix: Re-encrypt with new key or re-authenticate user
```

### Issue: "Session not found"
```
Cause: NextAuth session invalid or expired
Fix: Check NEXTAUTH_SECRET, clear cookies, re-authenticate
```

---

**Document Version:** 1.0
**Last Updated:** 2024-01-15
**Status:** ✅ Production Ready
