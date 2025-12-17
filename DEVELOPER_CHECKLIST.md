# Developer Checklist - Meta Ads AI Tool

## Pre-Development Setup

### Initial Setup
- [ ] Clone repository: `git clone <url>`
- [ ] Install dependencies: `npm install --legacy-peer-deps`
- [ ] Copy `.env.example` to `.env.local`
- [ ] Fill in all required environment variables
- [ ] Run dev server: `npm run dev`
- [ ] Verify application loads at `http://localhost:3000`

### Credentials Setup
- [ ] Create Google OAuth credentials (https://console.cloud.google.com)
  - [ ] Create project
  - [ ] Enable Google+ API
  - [ ] Create OAuth 2.0 credentials
  - [ ] Add redirect: `http://localhost:3000/api/auth/callback/google`
  - [ ] Copy Client ID and Secret to `.env.local`

- [ ] Create OpenAI API key (https://platform.openai.com)
  - [ ] Sign up or log in
  - [ ] Create API key
  - [ ] Add to `.env.local`

- [ ] Setup Meta Ads API (https://developers.facebook.com)
  - [ ] Create developer app
  - [ ] Add Instagram Graph API
  - [ ] Get App ID and Secret
  - [ ] Generate long-lived user token
  - [ ] Get Ad Account ID
  - [ ] Add to `.env.local`

## Development Workflow

### Code Quality
- [ ] Run linter: `npm run lint`
- [ ] Fix issues: ESLint should pass without errors
- [ ] Check TypeScript: `npm run build` - no TS errors
- [ ] Format code consistently

### Feature Development
- [ ] Create feature branch: `git checkout -b feature/feature-name`
- [ ] Implement feature
- [ ] Add/update type definitions
- [ ] Test feature locally
- [ ] Create tests (if applicable)
- [ ] Update documentation
- [ ] Commit with descriptive message

### Testing Checklist
- [ ] [ ] Manual testing on local machine
- [ ] [ ] Test authentication flow
- [ ] [ ] Test Meta Ads connection
- [ ] [ ] Test campaign operations (pause, resume, budget)
- [ ] [ ] Test AI chat functionality
- [ ] [ ] Test error scenarios
- [ ] [ ] Test responsive design (mobile/tablet/desktop)

## Component Development

### When Adding New Components
- [ ] Create component file in `/components`
- [ ] Use TypeScript with proper types
- [ ] Add `readonly` to component props
- [ ] Use `Readonly<>` for prop types
- [ ] Add proper error handling
- [ ] Make responsive with Tailwind
- [ ] Add comments for complex logic
- [ ] Export component as default or named export

### When Modifying Components
- [ ] Update related types in `/lib/store.ts`
- [ ] Update Zustand store actions if needed
- [ ] Maintain backward compatibility
- [ ] Update documentation

## API Development

### When Adding New API Routes
- [ ] Create file in appropriate `/api/*` folder
- [ ] Follow naming convention: `route.ts`
- [ ] Implement GET/POST/PUT/DELETE handlers
- [ ] Add authentication check (`getServerSession`)
- [ ] Add error handling and validation
- [ ] Use TypeScript for request/response types
- [ ] Add try-catch blocks
- [ ] Return proper HTTP status codes
- [ ] Document expected request/response format

### API Best Practices
- [ ] Validate all inputs
- [ ] Check authentication on protected routes
- [ ] Return consistent error format
- [ ] Log errors for debugging
- [ ] Handle Meta Ads API errors gracefully
- [ ] Return appropriate HTTP status codes

## Testing

### Manual Testing
- [ ] [ ] Sign in with Google
- [ ] [ ] Navigate to dashboard
- [ ] [ ] Connect Meta Ads account
- [ ] [ ] View campaigns
- [ ] [ ] Pause a campaign
- [ ] [ ] Resume a campaign
- [ ] [ ] Update campaign budget
- [ ] [ ] Chat with AI
- [ ] [ ] Ask AI questions
- [ ] [ ] Get recommendations from AI

### Edge Cases
- [ ] [ ] No campaigns loaded
- [ ] [ ] API rate limit exceeded
- [ ] [ ] Invalid credentials
- [ ] [ ] Network timeout
- [ ] [ ] Session expired
- [ ] [ ] AI service unavailable

## Before Committing

- [ ] Code compiles: `npm run build`
- [ ] No TypeScript errors
- [ ] Linter passes: `npm run lint`
- [ ] Tests pass (if added)
- [ ] Updated relevant documentation
- [ ] Commits are atomic and well-described
- [ ] No console.log() or debug statements left
- [ ] No hardcoded credentials or secrets

## Before Creating Pull Request

- [ ] Synced with main branch
- [ ] Tested locally thoroughly
- [ ] Updated README if needed
- [ ] Added code comments for complex logic
- [ ] Types are properly defined
- [ ] Error handling is complete
- [ ] No breaking changes
- [ ] Performance is acceptable

## Documentation Updates

### When to Update Documentation
- [ ] New feature added
- [ ] API endpoint changed
- [ ] Configuration changed
- [ ] Dependencies updated
- [ ] Deployment process changed

### Documentation Files to Check
- [ ] README.md - general info
- [ ] ARCHITECTURE.md - technical details
- [ ] DEPLOYMENT.md - deployment info
- [ ] QUICKSTART.md - setup instructions
- [ ] PROJECT_SUMMARY.md - project overview
- [ ] Code comments - inline docs

## Performance Optimization

### Checklist
- [ ] Component renders are efficient
- [ ] No unnecessary re-renders
- [ ] API calls are optimized
- [ ] Cache is used appropriately
- [ ] Bundle size is checked
- [ ] Images are optimized
- [ ] Lazy loading implemented where needed

### Performance Testing
- [ ] Use React DevTools Profiler
- [ ] Check Network tab for API calls
- [ ] Monitor component render times
- [ ] Test with slow 3G network
- [ ] Test on low-end devices

## Security Review

### Checklist
- [ ] No hardcoded secrets in code
- [ ] All sensitive data in environment variables
- [ ] Input validation on all endpoints
- [ ] Authentication checks on protected routes
- [ ] CORS configured correctly
- [ ] SQL injection prevention (if using DB)
- [ ] XSS prevention
- [ ] No sensitive data in logs
- [ ] API key rotation planned
- [ ] Rate limiting considered

## Deployment Preparation

### Pre-Deployment Checklist
- [ ] [ ] Build succeeds: `npm run build`
- [ ] [ ] All TypeScript errors resolved
- [ ] [ ] ESLint passes
- [ ] [ ] Environment variables documented
- [ ] [ ] Deployment guide reviewed
- [ ] [ ] Error monitoring setup
- [ ] [ ] Logging configured
- [ ] [ ] Database migrations ready (if applicable)
- [ ] [ ] Backups configured
- [ ] [ ] Disaster recovery plan

### Deployment Platforms
Choose one:
- [ ] Vercel (recommended)
- [ ] Railway
- [ ] Render
- [ ] AWS
- [ ] Docker/Self-hosted

### Post-Deployment
- [ ] [ ] Verify application is running
- [ ] [ ] Test authentication flow
- [ ] [ ] Test API endpoints
- [ ] [ ] Check error logging
- [ ] [ ] Monitor performance metrics
- [ ] [ ] Verify SSL certificate
- [ ] [ ] Test on different browsers
- [ ] [ ] Check mobile responsiveness

## Maintenance

### Regular Tasks
- [ ] [ ] Review and update dependencies monthly
- [ ] [ ] Check for security updates
- [ ] [ ] Monitor error logs
- [ ] [ ] Check API quota usage
- [ ] [ ] Review and rotate API keys quarterly
- [ ] [ ] Update documentation
- [ ] [ ] Backup data

### Monitoring
- [ ] [ ] Set up uptime monitoring
- [ ] [ ] Set up error tracking (Sentry)
- [ ] [ ] Configure log aggregation
- [ ] [ ] Set up performance alerts
- [ ] [ ] Create dashboards for key metrics

## Troubleshooting Common Issues

### npm install fails
```bash
npm install --legacy-peer-deps --force
```

### Build fails
```bash
rm -rf .next node_modules
npm install --legacy-peer-deps
npm run build
```

### Dev server won't start
- Check if port 3000 is in use
- Check `.env.local` is correctly formatted
- Verify Node.js version is 18+

### API not responding
- Check server logs
- Verify .env.local has all required variables
- Check API credentials are correct

## Code Organization

### File Structure Rules
- [ ] Components in `/components`
- [ ] API routes in `/app/api`
- [ ] Pages in `/app`
- [ ] Utilities in `/lib`
- [ ] Styles in component files (Tailwind)
- [ ] Types defined near usage or in `store.ts`

### Naming Conventions
- [ ] Components: PascalCase (e.g., `CampaignList.tsx`)
- [ ] Hooks: camelCase starting with `use` (e.g., `useMetaAdsStore`)
- [ ] Utilities: camelCase (e.g., `fetchCampaigns.ts`)
- [ ] Constants: UPPER_SNAKE_CASE (e.g., `MAX_ITEMS`)
- [ ] Types: PascalCase (e.g., `Campaign`, `ChatMessage`)

## Git Workflow

### Commit Message Format
```
type(scope): subject

body (optional)
footer (optional)
```

Types: feat, fix, docs, style, refactor, test, chore

Example:
```
feat(chat): add AI agent response formatting

- Added response text extraction from JSON
- Improved error handling for API calls
- Closes #123
```

### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation
- `refactor/description` - Code refactoring

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com)
- [NextAuth.js](https://next-auth.js.org)
- [Zustand](https://zustand-demo.vercel.app/)

---

**Happy developing!** 🚀
