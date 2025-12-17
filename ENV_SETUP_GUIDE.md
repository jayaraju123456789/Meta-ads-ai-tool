# Environment Variables Setup Guide

## Quick Start

Copy this template to `.env.local` and fill in your values:

```env
# ============================================
# MongoDB Configuration (REQUIRED)
# ============================================
MONGODB_URI=mongodb+srv://username:password@cluster0.mongodb.net/meta-ads-ai

# Optional: Custom encryption key for token storage (32 chars)
# If not set, uses default insecure key - DO NOT use in production!
# ENCRYPTION_KEY=your-32-character-encryption-key-here

# ============================================
# Meta / Facebook Configuration
# ============================================
META_APP_ID=your-meta-app-id
META_APP_SECRET=your-meta-app-secret
META_REDIRECT_URI=http://localhost:3000/api/meta/callback

# ============================================
# Authentication (NextAuth)
# ============================================
NEXTAUTH_SECRET=generate-with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (for Google login/signup)
GOOGLE_ID=your-google-oauth-id
GOOGLE_SECRET=your-google-oauth-secret

# ============================================
# Stripe Configuration
# ============================================
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_test_...

# ============================================
# Optional: OpenAI (for AI features)
# ============================================
# OPENAI_API_KEY=sk-...

# ============================================
# Optional: LangChain
# ============================================
# LANGCHAIN_API_KEY=...
```

## Getting Your Values

### MongoDB
1. Create free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user
3. Get connection string from "Connect" button
4. Replace `<username>`, `<password>`, and `<cluster>` in the URI

### Meta / Facebook
1. Go to https://developers.facebook.com
2. Create app → Select "Business"
3. Add product "Marketing API"
4. Get App ID and App Secret from Settings
5. Set OAuth redirect URL to your app's `/api/meta/callback`

### Google OAuth
1. Go to https://console.cloud.google.com
2. Create OAuth 2.0 credentials (Web application)
3. Add localhost:3000 to authorized redirect URIs
4. Copy Client ID and Client Secret

### Stripe
1. Go to https://dashboard.stripe.com
2. Copy Secret Key from Developers → API keys
3. Get Webhook Secret from Webhooks section
4. Test mode keys start with `sk_test_`, live with `sk_live_`

### NextAuth
Generate a random secret:
```bash
openssl rand -base64 32
# or use any 32+ character random string
```

## Production Checklist

Before deploying to production:

- [ ] Use **strong, unique** `NEXTAUTH_SECRET`
- [ ] Generate and set `ENCRYPTION_KEY` (32 characters)
- [ ] Use **live** Meta App ID/Secret (not test)
- [ ] Use **live** Stripe keys (not test)
- [ ] Update `NEXTAUTH_URL` to your production domain
- [ ] Update `META_REDIRECT_URI` to your production domain
- [ ] Use production MongoDB connection string
- [ ] Enable HTTPS only in Stripe dashboard
- [ ] Set up webhook retries in Stripe
- [ ] Monitor MongoDB connection limits
- [ ] Enable encryption at rest in MongoDB Atlas

## Testing

### Quick Test with Dev Server

```bash
# 1. Set up .env.local with test values
# 2. Start dev server
npm run dev

# 3. Test MongoDB connection
curl http://localhost:3000/api/campaigns

# 4. Test Meta OAuth
# Visit http://localhost:3000/meta/connect

# 5. Test Stripe webhook (locally)
# Use stripe-cli: stripe listen --forward-to localhost:3000/api/payment/webhook
```

## Troubleshooting

### "Cannot connect to MongoDB"
- Check `MONGODB_URI` is correct
- Verify cluster allows your IP address
- Test connection: `mongosh "MONGODB_URI"`

### "Invalid Meta App ID"
- Verify `META_APP_ID` is correct (usually numeric)
- Check app hasn't been deleted
- Ensure app is in development mode or approved

### "Google OAuth failed"
- Check redirect URI matches exactly
- Verify `GOOGLE_ID` and `GOOGLE_SECRET`
- Ensure localhost:3000 is in authorized origins

### "Stripe webhook not working"
- Verify `STRIPE_WEBHOOK_SECRET` is correct
- Check webhook is enabled in Stripe dashboard
- Use `stripe logs tail` for debugging

## Notes

- All test values use `test_` prefix (except Stripe which uses `sk_test_`)
- Never commit `.env.local` to version control
- `.env.local` is in `.gitignore` automatically
- For staging/production, use Vercel/Railway environment variables
- Rotate secrets regularly in production
