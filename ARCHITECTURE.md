# Architecture Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend Layer                           │
├─────────────────────────────────────────────────────────────────┤
│  React 19.2 + TypeScript + Tailwind CSS                         │
│  ├─ Dashboard Page (/dashboard)                                 │
│  ├─ Analytics Component                                         │
│  ├─ Campaign List Component                                     │
│  ├─ Chat Interface Component                                    │
│  └─ Meta Connect Component                                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                    Zustand State Management
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         API Layer                                │
├─────────────────────────────────────────────────────────────────┤
│  Next.js App Router                                             │
│  ├─ /api/auth/[...nextauth] → NextAuth OAuth                   │
│  ├─ /api/campaigns → Fetch campaigns from Meta Ads             │
│  ├─ /api/campaigns/[id] → Update campaign operations           │
│  └─ /api/chat → AI agent communication                         │
└─────────────────────────────────────────────────────────────────┘
                    ↙              ↓              ↘
         NextAuth Session    OpenAI API       Meta Ads API
         & OAuth Flow        (GPT-4)          (Graph API)
```

## Component Architecture

### Frontend Components

```
App
├── SessionWrapper (NextAuth Session Provider)
└── RootLayout
    └── Dashboard
        ├── Tabs
        │   ├── Analytics Tab
        │   │   └── Analytics Component
        │   ├── Campaigns Tab
        │   │   └── CampaignList Component
        │   │       └── Campaign Items (expandable)
        │   └── AI Tab
        │       └── ChatInterface Component
        ├── MetaConnect Component (if not connected)
        └── Error Handling
```

### State Management Flow

```
useMetaAdsStore (Zustand)
├── Authentication State
│   ├── isConnected: boolean
│   ├── accessToken: string | null
│   └── adAccountId: string | null
├── Campaign State
│   ├── campaigns: Campaign[]
│   ├── selectedCampaignId: string | null
│   └── loadingCampaigns: boolean
├── Chat State
│   ├── chatMessages: ChatMessage[]
│   └── isChatLoading: boolean
├── Analytics State
│   ├── totalSpend: number
│   ├── totalImpressions: number
│   ├── totalClicks: number
│   └── totalConversions: number
└── Actions
    ├── setConnection()
    ├── setCampaigns()
    ├── addChatMessage()
    ├── updateCampaign()
    └── disconnect()
```

## Data Flow Diagram

### Campaign Fetching Flow
```
User Views Dashboard
        ↓
useEffect Hook
        ↓
fetchCampaigns() called
        ↓
POST /api/campaigns
        ↓
getServerSession() [NextAuth]
        ↓
Fetch from Meta Graph API
        ↓
Fetch Insights for each Campaign
        ↓
Transform & Return Data
        ↓
setCampaigns() in Zustand
        ↓
Component Re-render with Data
```

### Chat Interaction Flow
```
User Types Message
        ↓
Form Submit
        ↓
addChatMessage() [User message]
        ↓
POST /api/chat { message, campaignsData }
        ↓
MetaAdsAgent.chat()
        ↓
OpenAI API Call (GPT-4)
        ↓
├── If Action: Parse & Execute
│   ├── pause_campaign()
│   ├── resume_campaign()
│   └── update_budget()
└── Return Response Text
        ↓
addChatMessage() [AI response]
        ↓
Chat UI Updates
```

### Campaign Update Flow
```
User Clicks "Pause Campaign"
        ↓
handleCampaignAction()
        ↓
POST /api/campaigns/[campaignId]
    { action: 'pause' }
        ↓
getServerSession()
        ↓
Meta Graph API POST Request
        ↓
Success Response
        ↓
onRefresh() called
        ↓
Fetch Updated Campaigns
        ↓
UI Updated
```

## API Endpoints Reference

### Authentication
```
POST /api/auth/signin
POST /api/auth/signout
GET  /api/auth/session
POST /api/auth/callback/google
```

### Campaigns
```
GET /api/campaigns
  Response: { campaigns: Campaign[] }

POST /api/campaigns/[campaignId]
  Body: { action: 'pause'|'resume'|'update_budget', budget?: number }
  Response: { success: boolean, data: any }

GET /api/campaigns/[campaignId]
  Response: { impressions, clicks, spend, actions, cpc, cpm }
```

### AI Chat
```
POST /api/chat
  Body: { message: string, campaignsData?: Campaign[] }
  Response: { response: string, action?: AgentAction }
```

## Type System

### Campaign Type
```typescript
interface Campaign {
  id: string;                    // Meta campaign ID
  name: string;                  // Campaign name
  status: 'ACTIVE' | 'PAUSED';  // Campaign status
  budget: number;                // Daily budget
  spent: number;                 // Amount spent (30 days)
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  conversions: number;           // Conversion count
}
```

### ChatMessage Type
```typescript
interface ChatMessage {
  id: string;                         // Unique message ID
  role: 'user' | 'assistant';        // Message sender
  content: string;                    // Message content
  timestamp: Date;                    // When sent
}
```

### AgentAction Type
```typescript
interface AgentAction {
  type: 'get_campaigns' | 'pause_campaign' | 
        'resume_campaign' | 'update_budget' | 
        'get_insights' | 'none';
  campaignId?: string;                // Campaign to act on
  budget?: number;                    // New budget amount
  reasoning: string;                  // Why this action
}
```

## Security Architecture

### Authentication Layer
- NextAuth v4 with Google OAuth
- Session tokens stored in httpOnly cookies
- CSRF protection built-in

### API Security
- Server-side session validation
- Meta Ads API token never exposed to client
- Access token validated on each request
- Rate limiting recommended

### Data Protection
- Credentials stored in environment variables
- No sensitive data in localStorage
- HTTPS required in production
- API responses validated

## Performance Considerations

### Frontend Optimization
- Component code-splitting with dynamic imports
- Memoization for expensive components
- Zustand for efficient state updates
- CSS-in-JS for optimized styling

### Backend Optimization
- API response caching strategy
- Meta Ads API calls cached (configurable TTL)
- Chat history limited to 20 messages
- Batched campaign updates possible

### Database (if added)
- Connection pooling for database
- Query optimization with indexes
- Pagination for large datasets
- Materialized views for analytics

## Scalability Strategy

### Current Scale
- Single instance deployment suitable for:
  - < 1,000 active users
  - < 100 campaigns per user
  - < 10 requests per second

### Future Scaling
```
Load Balancer
├─ Instance 1 (App)
├─ Instance 2 (App)
└─ Instance 3 (App)
     ↓
  Shared Session Store (Redis)
     ↓
  Database (PostgreSQL)
     ↓
  Cache Layer (Redis)
```

## Error Handling Strategy

### Client-Side Errors
```
User Action
    ↓
Try-Catch Block
    ↓
├─ Success: Update UI
└─ Error: Show notification
    ↓
Log to console/Sentry
```

### Server-Side Errors
```
API Request
    ↓
Try-Catch Block
    ↓
├─ Success: Return 200
└─ Error: Return 400-500
    ↓
Log error details
    ↓
Return user-friendly message
```

## Third-Party Integrations

### OpenAI (AI)
- Model: GPT-4
- Endpoint: https://api.openai.com/v1/chat/completions
- Request/Response format: JSON
- Rate limited to 60 requests/min (free tier)

### Meta Graph API
- Base URL: https://graph.instagram.com/v18.0
- Endpoint: Campaign data, insights, actions
- Authentication: Bearer token
- Rate limited by Meta

### Google OAuth
- Provider: Google Cloud Console
- Scopes: Basic profile, email
- Redirect: /api/auth/callback/google
- Session management: NextAuth

## Deployment Architecture

### Development
```
Local Machine
├─ npm run dev
├─ http://localhost:3000
├─ .env.local (local credentials)
└─ Next.js dev server with hot reload
```

### Production (Vercel)
```
GitHub Repository
    ↓
Push to main branch
    ↓
Vercel CI/CD
    ├─ npm install --legacy-peer-deps
    ├─ npm run build
    └─ npm start
    ↓
Vercel Edge Network
    ├─ CDN for static assets
    ├─ Serverless functions for API routes
    └─ Automatic HTTPS
    ↓
Production URL
```

## Monitoring & Observability

### Logs
- Application logs → console/file
- Error logs → browser console/Sentry
- API request logs → server logs

### Metrics
- Page load time
- API response time
- Chat response time
- Error rate

### Alerts
- Deployment failures
- API errors > threshold
- Performance degradation
- 5xx errors

## Testing Strategy

### Unit Tests
- Component tests with React Testing Library
- Utility function tests with Jest

### Integration Tests
- API endpoint tests
- End-to-end auth flow
- Campaign operations flow

### E2E Tests
- Full user journey testing
- Dashboard → Connect → View → Update flow

---

For more details on specific components, check the respective files in `/lib` and `/components` directories.
