# Deployment Guide

This guide covers deploying the Meta Ads AI Tool to various platforms.

## Option 1: Vercel (Recommended) ⭐

Vercel is the easiest and most recommended platform for Next.js applications.

### Prerequisites
- Vercel account (free at https://vercel.com)
- GitHub account (for automatic deployments)

### Steps

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit: Meta Ads AI Tool"
git branch -M main
git remote add origin https://github.com/yourusername/meta-ads-ai-tool.git
git push -u origin main
```

2. **Deploy to Vercel**
- Visit https://vercel.com/import
- Select your GitHub repository
- Vercel will auto-detect Next.js

3. **Configure Environment Variables**
In Vercel dashboard, go to Settings → Environment Variables and add:
```
NEXTAUTH_URL=https://yourdomain.vercel.app
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
GOOGLE_ID=your_google_id
GOOGLE_SECRET=your_google_secret
OPENAI_API_KEY=your_openai_key
META_APP_ID=your_meta_id
META_APP_SECRET=your_meta_secret
```

4. **Update OAuth Redirect URIs**
- Google Cloud Console: Add `https://yourdomain.vercel.app/api/auth/callback/google`
- Meta App: Add similar callback URL

5. **Deploy**
```bash
vercel
```

### Auto-Deployments
Any push to `main` branch automatically deploys to production!

---

## Option 2: Railway

### Steps

1. **Create Railway Account**
Visit https://railway.app

2. **Connect GitHub Repository**
- Click "New Project"
- Select "GitHub Repo"
- Authorize and select repository

3. **Configure Environment**
Go to Variables tab and add:
```
NEXTAUTH_URL=https://your-railway-url
NEXTAUTH_SECRET=generate_secure_secret
GOOGLE_ID=your_id
GOOGLE_SECRET=your_secret
OPENAI_API_KEY=your_key
```

4. **Deploy**
Railway auto-deploys on push to main

---

## Option 3: Docker + Cloud Provider (AWS, GCP, Azure)

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy app code
COPY . .

# Build the app
RUN npm run build

# Expose port
EXPOSE 3000

# Start the app
CMD ["npm", "start"]
```

### Build and Run Locally
```bash
docker build -t meta-ads-ai-tool .
docker run -p 3000:3000 --env-file .env.local meta-ads-ai-tool
```

### Deploy to AWS EC2
```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-instance.com

# Install Docker
sudo apt update && sudo apt install -y docker.io

# Clone repository
git clone https://github.com/yourusername/meta-ads-ai-tool.git
cd meta-ads-ai-tool

# Create .env.production
sudo nano .env.production

# Build and run
sudo docker build -t meta-ads-ai-tool .
sudo docker run -d -p 80:3000 --env-file .env.production meta-ads-ai-tool
```

---

## Option 4: AWS Amplify

### Steps

1. **Connect Repository**
- Go to AWS Amplify Console
- Click "New app" → "Host web app"
- Connect your GitHub repository

2. **Configure Build Settings**
Amplify auto-detects Next.js and configures properly

3. **Add Environment Variables**
- App settings → Environment variables
- Add all required secrets

4. **Deploy**
Click "Save and deploy" - Amplify handles the rest!

---

## Option 5: Render.com

### Steps

1. **Create Account** at https://render.com

2. **New Web Service**
- Click "New +"
- Select "Web Service"
- Connect GitHub repository

3. **Configure**
- Name: `meta-ads-ai-tool`
- Environment: `Node`
- Build command: `npm install --legacy-peer-deps && npm run build`
- Start command: `npm start`

4. **Environment Variables**
Add in "Environment" section

5. **Deploy**
Click "Create Web Service"

---

## Production Checklist

Before deploying to production:

- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Generate secure `NEXTAUTH_SECRET`: `openssl rand -base64 32`
- [ ] Update Google OAuth redirect URIs
- [ ] Update Meta Ads API redirect URIs
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL
- [ ] Set up error monitoring (Sentry optional)
- [ ] Test authentication flow end-to-end
- [ ] Test Meta Ads API connection
- [ ] Test OpenAI integration
- [ ] Set up logging and monitoring
- [ ] Configure backup strategy
- [ ] Review security settings

---

## Environment Variables for Production

```env
# REQUIRED
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=use_openssl_rand_base64_32_output
NEXTAUTH_URL_INTERNAL=https://yourdomain.com

GOOGLE_ID=your_production_google_id
GOOGLE_SECRET=your_production_google_secret

OPENAI_API_KEY=your_production_openai_key

META_APP_ID=your_production_meta_app_id
META_APP_SECRET=your_production_meta_app_secret

# OPTIONAL
NODE_ENV=production
LOG_LEVEL=info
```

---

## Monitoring & Logging

### Sentry Setup (Error Tracking)
```bash
npm install @sentry/nextjs
```

### CloudFlare (CDN)
1. Add your domain to CloudFlare
2. Update nameservers at your domain registrar
3. Enable Automatic HTTPS

### Uptime Monitoring
- Use services like Uptime Robot
- Monitor `/api/health` endpoint (add this if needed)
- Set alerts for downtime

---

## Scaling Considerations

### Database
If you add a database layer:
- PostgreSQL on AWS RDS
- MongoDB Atlas
- Firebase Firestore

### Caching
- Implement Redis for session caching
- Use CDN for static assets
- Cache Meta Ads API responses

### Load Balancing
- Vercel handles auto-scaling
- For Docker: Use Kubernetes (EKS, GKE)

---

## Troubleshooting Deployment

### Build Fails on Deploy
```bash
# Verify locally first
npm install --legacy-peer-deps
npm run build
```

### Environment Variables Not Loading
- Verify variable names exactly match
- No extra spaces or quotes
- Restart application after adding

### 502 Bad Gateway
- Check application logs
- Verify all dependencies installed
- Confirm API credentials valid

### CORS Errors
- Update CORS policy in API routes
- Ensure frontend URL in allowed origins
- Check domain SSL certificate

---

## Cost Estimates

| Platform | Free Tier | Paid Plans |
|----------|-----------|-----------|
| Vercel | ✅ Yes | $20+/month |
| Railway | $5/month | Pay as you go |
| Render | Limited | $7+/month |
| AWS EC2 | 1 year free | $5-20+/month |
| Docker | Free (self-hosted) | Infrastructure cost |

---

## Support & Help

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- AWS Docs: https://docs.aws.amazon.com
- Docker Docs: https://docs.docker.com

---

**Happy deploying!** 🚀
