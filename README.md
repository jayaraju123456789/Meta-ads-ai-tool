# Meta Ads AI Tool

An intelligent Next.js application that combines AI with Meta Ads management. Optimize your advertising campaigns using conversational AI powered by OpenAI.

## 🚀 Features

- **Authentication**: Secure sign-in with Google via NextAuth
- **Meta Ads Integration**: Connect directly to your Meta Ads account
- **AI Assistant**: Chat-based interface powered by GPT-4 for campaign optimization
- **Campaign Management**: View, pause, resume, and update campaign budgets
- **Real-time Analytics**: Track performance metrics (impressions, clicks, conversions, ROI)
- **Smart Recommendations**: AI-driven insights to improve campaign performance
- **Responsive Dashboard**: Beautiful, user-friendly interface

## 📋 Prerequisites

- Node.js 18.0 or higher
- npm or yarn package manager
- Google OAuth credentials (for authentication)
- Meta/Facebook Business Account with API access
- OpenAI API key (for AI features)

## 🔧 Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd meta-ads-ai-tool
```

2. Install dependencies:
```bash
npm install --legacy-peer-deps
```

3. Set up environment variables in `.env.local`:
```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_random_secret_here

# Google OAuth
GOOGLE_ID=your_google_oauth_id
GOOGLE_SECRET=your_google_oauth_secret

# Firebase (optional)
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_APP_ID=your_firebase_app_id

# Meta Ads API
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_REDIRECT_URI=http://localhost:3000/meta/callback

# OpenAI API
OPENAI_API_KEY=your_openai_api_key
```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 📁 Project Structure

```
meta-ads-ai-tool/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/    # Authentication endpoints
│   │   ├── campaigns/             # Campaign management APIs
│   │   └── chat/                  # AI chat endpoint
│   ├── dashboard/                 # Main dashboard page
│   ├── layout.tsx                 # Root layout with SessionProvider
│   ├── globals.css                # Global styles
│   └── page.tsx                   # Home redirects to dashboard
├── components/
│   ├── ui/
│   │   └── tabs.tsx              # Tab component
│   ├── Analytics.tsx             # Performance analytics display
│   ├── CampaignList.tsx          # Campaign management interface
│   ├── ChatInterface.tsx         # AI chat interface
│   └── MetaConnect.tsx           # Meta Ads connection setup
├── lib/
│   ├── meta-ads-agent.ts         # AI agent service (OpenAI)
│   ├── meta-ads-client.ts        # Meta Ads API client
│   └── store.ts                  # Zustand state management
├── public/                        # Static assets
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
└── README.md                      # This file
```

## 🔐 Authentication Flow

1. User clicks "Sign In" on dashboard
2. Redirected to Google OAuth login
3. After authentication, redirected to dashboard
4. User connects their Meta Ads account with API token and account ID
5. Session stores credentials securely
6. Dashboard loads and displays campaigns

## 🤖 AI Agent Capabilities

The AI agent (powered by GPT-4) understands:
- Campaign performance analysis
- Budget optimization recommendations
- Campaign pause/resume actions
- Performance metrics interpretation
- Multi-campaign comparisons
- ROI analysis
- Cost per click (CPC) and cost per thousand impressions (CPM) calculations

### Example Prompts
- "Which campaign is performing best?"
- "Pause my underperforming campaigns"
- "Increase budget for my top campaign by 20%"
- "What's my average cost per click?"
- "Show me ROI analysis for all campaigns"
- "Which campaigns should I focus on?"
- "Analyze my spending patterns"

## 📊 API Endpoints

### Campaigns
- `GET /api/campaigns` - Fetch all campaigns with metrics
  - Requires: User authentication
  - Returns: Array of campaigns with performance data

- `POST /api/campaigns/[campaignId]` - Update campaign
  - Requires: User authentication
  - Body: `{ action: 'pause' | 'resume' | 'update_budget', budget?: number }`
  - Returns: Success status

- `GET /api/campaigns/[campaignId]` - Get campaign insights
  - Requires: User authentication
  - Returns: Detailed campaign metrics

### Chat
- `POST /api/chat` - Send message to AI agent
  - Requires: User authentication
  - Body: `{ message: string, campaignsData?: Campaign[] }`
  - Returns: `{ response: string, action?: AgentAction }`

### Authentication
- `POST/GET /api/auth/[...nextauth]` - NextAuth endpoints
  - Handles Google OAuth flow

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React 19.2, TypeScript, Tailwind CSS |
| Backend | Next.js 16.0 (App Router), Node.js |
| Authentication | NextAuth 4.24 with Google OAuth |
| AI | OpenAI API, LangChain 0.3.0 |
| State Management | Zustand 4.5 |
| HTTP Client | Axios 1.13 |
| Forms | React Hook Form 7.65 |
| Database | Firebase (optional) |

## 🔄 Data Flow

```
User Request
    ↓
Dashboard/Chat Interface (React)
    ↓
Next.js API Route (/api/*)
    ↓
├─→ AI Agent (OpenAI)
│   ├─→ Analyzes user request
│   └─→ Recommends actions
│
└─→ Meta Ads API
    ├─→ Fetch campaign data
    └─→ Execute campaign actions
    ↓
Response & UI Update
```

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Railway/Render/etc.
Set environment variables in your deployment platform dashboard:
- `NEXTAUTH_URL` - Your production URL
- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `GOOGLE_ID` - Google OAuth ID
- `GOOGLE_SECRET` - Google OAuth Secret
- `OPENAI_API_KEY` - Your OpenAI API key
- Other Meta Ads credentials as needed

## 📝 Getting API Credentials

### Meta Ads API
1. Visit [Facebook Developers](https://developers.facebook.com)
2. Create an app (choose "Manage Ads" category)
3. Get your **App ID** and **App Secret** from Settings
4. Add **Instagram Graph API** product to your app
5. Generate a long-lived user access token (60 days)
6. Find your **Ad Account ID** in Facebook Ads Manager (Settings → Ad Accounts)

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (dev)
   - `https://yourdomain.com/api/auth/callback/google` (prod)
6. Copy **Client ID** and **Client Secret**

### OpenAI API
1. Create account at [OpenAI](https://openai.com)
2. Go to API keys in account settings
3. Create a new secret key
4. Copy and paste into `.env.local`

## 🐛 Troubleshooting

### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npm run build
```

### "Cannot find module" errors
Install missing packages:
```bash
npm install --legacy-peer-deps
```

### Meta API returns 401 Unauthorized
- Token expired: Generate a new long-lived token
- Wrong Account ID: Verify format (should be without 'act_' prefix sometimes)
- Insufficient permissions: Check app roles in Business Manager

### Chat not responding
- Check `OPENAI_API_KEY` is set
- Verify OpenAI account has credits
- Check API usage limits
- Review error logs in browser console

### NextAuth/Google OAuth not working
- Verify redirect URIs match exactly
- Check `NEXTAUTH_SECRET` is set
- Clear browser cookies and try again
- Ensure session middleware is properly configured

## 📈 Performance Optimization

- Campaign data is cached in Zustand store
- Chat history limited to 20 messages (auto-cleanup)
- Lazy load components
- API requests throttled
- Use production build for deployment
- Enable caching headers for static assets

## 🔒 Security Best Practices

- ✅ Never commit `.env.local` to git (already in .gitignore)
- ✅ All API keys stored in environment variables
- ✅ NextAuth handles session management
- ✅ HTTPS required in production
- ✅ Validate all user inputs on backend
- ✅ Rate limiting recommended for API routes
- ✅ Implement CORS policies for external API calls
- ✅ Regularly rotate API keys (Meta, OpenAI)

## 📄 License

MIT License - feel free to use this for your projects!

## 🎯 Future Roadmap

- [ ] Multi-account support (manage multiple Meta accounts)
- [ ] Advanced analytics with interactive charts
- [ ] Budget forecasting and alerts
- [ ] A/B testing recommendations
- [ ] Mobile app (React Native)
- [ ] Slack integration
- [ ] Scheduled optimization tasks (cron jobs)
- [ ] Custom AI models fine-tuning
- [ ] Competitor analysis
- [ ] Lead generation insights
- [ ] Video performance analytics
- [ ] Instagram Shop optimization

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit (`git commit -m 'Add amazing feature'`)
5. Push (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## 📧 Support & Issues

- GitHub Issues: Report bugs and feature requests
- Documentation: Check README and inline code comments
- Community: Contribute and improve the project

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth Documentation](https://next-auth.js.org)
- [OpenAI API Guide](https://platform.openai.com/docs)
- [Meta Graph API Docs](https://developers.facebook.com/docs/graph-api)
- [Tailwind CSS](https://tailwindcss.com)
- [React Documentation](https://react.dev)

---

**Built with ❤️ using Next.js, React, AI, and modern web technologies**

Last Updated: November 2025
