# Quick Start Guide - Meta Ads AI Tool

## 5-Minute Setup

### 1. Install Dependencies (1 min)
```bash
npm install --legacy-peer-deps
```

### 2. Configure Environment (2 min)
Create `.env.local` in the project root:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Get these from https://console.cloud.google.com
GOOGLE_ID=your_google_client_id
GOOGLE_SECRET=your_google_client_secret

# Get from https://platform.openai.com/api-keys
OPENAI_API_KEY=your_openai_api_key

# Meta Ads (optional initially, can add later)
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
```

### 3. Run Development Server (2 min)
```bash
npm run dev
```

Visit: http://localhost:3000

## 🎯 First Steps

1. **Sign In**: Click "Sign In" and authenticate with Google
2. **Connect Meta Ads**: On dashboard, enter your Meta Ads API token and Account ID
3. **View Campaigns**: See your campaigns and performance metrics
4. **Chat with AI**: Ask the AI assistant to optimize your campaigns

## 📝 Example Interactions

**You**: "Show me my best performing campaign"
**AI**: Analyzes data and shows insights

**You**: "Increase the top campaign budget by 25%"
**AI**: Updates budget and confirms action

**You**: "What's my average CPC?"
**AI**: Calculates and displays metric

## 🚀 Next Steps

1. **Explore Dashboard**: Familiarize with analytics and campaign management
2. **Test AI**: Try different prompts to understand capabilities
3. **Optimize Campaigns**: Follow AI recommendations
4. **Deploy**: When ready, deploy to Vercel or your hosting

## ⚠️ Troubleshooting

### npm install fails
```bash
npm install --legacy-peer-deps --force
```

### Cannot connect to Meta Ads
- Verify API token is valid
- Check Account ID format
- Ensure token has required permissions

### OpenAI API errors
- Confirm API key is correct
- Check account has credits
- Review API usage

## 📚 Full Documentation

See [README.md](./README.md) for comprehensive documentation

## 🆘 Need Help?

1. Check the main README.md
2. Review error messages in browser console
3. Check Next.js/NextAuth documentation
4. Open an issue with details

---

Ready to optimize your Meta Ads? Let's go! 🚀
