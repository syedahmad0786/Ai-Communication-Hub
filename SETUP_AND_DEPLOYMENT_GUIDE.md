# 🚀 Complete Setup & Deployment Guide
## AI Communication Hub - From Development to Production

**Last Updated**: February 12, 2026  
**Status**: Production-Ready Backend  
**Your Role**: Follow these steps to connect accounts, test, and deploy

---

## 📋 Table of Contents

1. [What You Need (Prerequisites)](#prerequisites)
2. [Step 1: Local Development Setup](#step-1-local-development-setup)
3. [Step 2: Database Configuration](#step-2-database-configuration)
4. [Step 3: Environment Variables Setup](#step-3-environment-variables-setup)
5. [Step 4: OAuth Integration Setup](#step-4-oauth-integration-setup)
6. [Step 5: Testing the API](#step-5-testing-the-api)
7. [Step 6: Hosting & Deployment](#step-6-hosting--deployment)
8. [Step 7: Data Storage & Security](#step-7-data-storage--security)
9. [Step 8: Going Live](#step-8-going-live)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before starting, you'll need:

### Required Accounts (Free Tier Available)

- [ ] **GitHub Account** - For code hosting and CI/CD
  - Sign up: https://github.com/signup
  - Why: Version control, deployment automation

- [ ] **Vercel Account** - For hosting the backend
  - Sign up: https://vercel.com/signup
  - Why: Seamless Next.js deployment, free tier available

- [ ] **PostgreSQL Database** - For data storage
  - Option A: Vercel Postgres (easiest, integrated)
  - Option B: Supabase (free tier, PostgreSQL)
  - Option C: Railway (simple deployment)
  - Why: Persistent data storage

- [ ] **OAuth Credentials** (for each platform you want to connect)
  - Gmail/Google: https://console.cloud.google.com
  - Outlook/Microsoft: https://portal.azure.com
  - Slack: https://api.slack.com/apps
  - WhatsApp: https://developers.facebook.com
  - Telegram: https://core.telegram.org/api
  - Teams: https://portal.azure.com

### Optional but Recommended

- [ ] **SendGrid or Resend** - For email notifications
  - SendGrid: https://sendgrid.com (free tier: 100 emails/day)
  - Resend: https://resend.com (free tier: 100 emails/day)

- [ ] **Sentry** - For error tracking
  - Sign up: https://sentry.io (free tier available)

- [ ] **Upstash Redis** - For caching/background jobs (optional)
  - Sign up: https://upstash.com (free tier available)

---

## Step 1: Local Development Setup

### 1.1 Verify Your Current Setup

```bash
# Check if Node.js is installed
node --version  # Should be v18+

# Check if npm is installed
npm --version

# Check if PostgreSQL is running
psql --version

# Check if the project exists
cd /home/code/ai-communication-hub
ls -la
```

### 1.2 Install Dependencies

```bash
cd /home/code/ai-communication-hub

# Install all dependencies
npm install

# Verify installation
npm list | head -20
```

### 1.3 Start Development Server

```bash
# Start the Next.js development server
npm run dev

# Output should show:
# ▲ Next.js 14.x.x
# - Local: http://localhost:3000
# - Environments: .env.local

# Keep this running in a terminal window
```

### 1.4 Verify Development Server

In another terminal:
```bash
# Test if server is running
curl http://localhost:3000

# Should return HTML content (not an error)
```

✅ **Development server is running locally**

---

## Step 2: Database Configuration

### 2.1 Choose Your Database Option

**Option A: Vercel Postgres** (Recommended - Easiest)
- Integrated with Vercel
- Automatic backups
- Free tier: 60 hours/month
- Best for: Getting started quickly

**Option B: Supabase** (Recommended - More Free Tier)
- Free tier: 500MB storage, unlimited API calls
- PostgreSQL-based
- Built-in authentication
- Best for: Production with generous free tier

**Option C: Railway** (Recommended - Simple)
- Free tier: $5/month credit
- Simple deployment
- PostgreSQL included
- Best for: Simple projects

**Option D: Self-Hosted** (Advanced)
- Use existing local PostgreSQL
- Full control
- Best for: Development only

### 2.2 Setup Vercel Postgres (Recommended)

**Step 1: Create Vercel Account**
1. Go to https://vercel.com/signup
2. Sign up with GitHub (easiest)
3. Verify email

**Step 2: Create Vercel Project**
1. Go to https://vercel.com/dashboard
2. Click "Add New" → "Project"
3. Import your GitHub repository (or create new)
4. Select "Next.js" as framework
5. Click "Deploy"

**Step 3: Add Postgres Database**
1. In Vercel dashboard, go to "Storage" tab
2. Click "Create Database" → "Postgres"
3. Name it: `ai-communication-hub`
4. Select region closest to you
5. Click "Create"

**Step 4: Get Connection String**
1. Click on the Postgres database
2. Copy the connection string (looks like: `postgresql://user:password@host/dbname`)
3. Save it somewhere safe (you'll need it)

### 2.3 Setup Supabase (Alternative)

**Step 1: Create Supabase Account**
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign up with GitHub
4. Create new project

**Step 2: Get Connection String**
1. Go to "Settings" → "Database"
2. Copy "Connection string" (URI format)
3. Save it somewhere safe

### 2.4 Verify Database Connection

```bash
# Test connection with your DATABASE_URL
# Replace with your actual connection string
psql "postgresql://user:password@host/dbname"

# If successful, you'll see:
# psql (14.x)
# Type "help" for help.
# dbname=>

# Type \q to exit
```

✅ **Database is configured and accessible**

---

## Step 3: Environment Variables Setup

### 3.1 Create .env.local File

```bash
cd /home/code/ai-communication-hub

# Create .env.local file
cat > .env.local << 'ENVFILE'
# ============================================
# DATABASE CONFIGURATION
# ============================================
# Get this from Vercel Postgres or Supabase
DATABASE_URL="postgresql://user:password@host/dbname"

# ============================================
# JWT CONFIGURATION
# ============================================
# Generate a random secret (use: openssl rand -base64 32)
JWT_SECRET="your-random-secret-here-min-32-chars"

# ============================================
# API CONFIGURATION
# ============================================
NEXT_PUBLIC_API_URL="http://localhost:3000"
NODE_ENV="development"

# ============================================
# OAUTH CREDENTIALS (Add as you set them up)
# ============================================
# Gmail/Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Outlook/Microsoft OAuth
MICROSOFT_CLIENT_ID="your-microsoft-client-id"
MICROSOFT_CLIENT_SECRET="your-microsoft-client-secret"

# Slack OAuth
SLACK_CLIENT_ID="your-slack-client-id"
SLACK_CLIENT_SECRET="your-slack-client-secret"

# ============================================
# OPTIONAL: AI & EXTERNAL SERVICES
# ============================================
# OpenAI (for AI features)
OPENAI_API_KEY="your-openai-api-key"

# SendGrid (for email notifications)
SENDGRID_API_KEY="your-sendgrid-api-key"

# Sentry (for error tracking)
SENTRY_DSN="your-sentry-dsn"

ENVFILE

echo "✅ .env.local created"
```

### 3.2 Generate JWT Secret

```bash
# Generate a secure random secret
openssl rand -base64 32

# Copy the output and replace JWT_SECRET in .env.local
```

### 3.3 Verify Environment Variables

```bash
# Check if .env.local exists
cat .env.local | head -10

# Should show your configuration (without exposing secrets)
```

✅ **Environment variables are configured**

---

## Step 4: OAuth Integration Setup

### 4.1 Gmail/Google OAuth Setup

**Step 1: Create Google Cloud Project**
1. Go to https://console.cloud.google.com
2. Click "Select a Project" → "New Project"
3. Name: "AI Communication Hub"
4. Click "Create"

**Step 2: Enable Gmail API**
1. Search for "Gmail API"
2. Click "Enable"
3. Go to "Credentials" tab
4. Click "Create Credentials" → "OAuth 2.0 Client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/google/callback`
   - `https://your-domain.com/api/auth/google/callback` (for production)
7. Click "Create"
8. Copy Client ID and Client Secret

**Step 3: Add to .env.local**
```bash
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

### 4.2 Outlook/Microsoft OAuth Setup

**Step 1: Create Azure App**
1. Go to https://portal.azure.com
2. Search for "App registrations"
3. Click "New registration"
4. Name: "AI Communication Hub"
5. Supported account types: "Accounts in any organizational directory"
6. Redirect URI: `http://localhost:3000/api/auth/microsoft/callback`
7. Click "Register"

**Step 2: Create Client Secret**
1. Go to "Certificates & secrets"
2. Click "New client secret"
3. Description: "Development"
4. Expires: "24 months"
5. Click "Add"
6. Copy the secret value (only shown once!)

**Step 3: Get Client ID**
1. Go to "Overview"
2. Copy "Application (client) ID"

**Step 4: Add to .env.local**
```bash
MICROSOFT_CLIENT_ID="your-client-id"
MICROSOFT_CLIENT_SECRET="your-client-secret"
```

### 4.3 Slack OAuth Setup

**Step 1: Create Slack App**
1. Go to https://api.slack.com/apps
2. Click "Create New App"
3. Choose "From scratch"
4. App name: "AI Communication Hub"
5. Workspace: Select your workspace
6. Click "Create App"

**Step 2: Configure OAuth**
1. Go to "OAuth & Permissions"
2. Add Redirect URLs:
   - `http://localhost:3000/api/auth/slack/callback`
   - `https://your-domain.com/api/auth/slack/callback` (for production)
3. Under "Scopes", add:
   - `channels:read`
   - `messages:read`
   - `users:read`
   - `team:read`
4. Click "Save URLs"

**Step 3: Get Credentials**
1. Go to "Basic Information"
2. Copy "Client ID" and "Client Secret"

**Step 4: Add to .env.local**
```bash
SLACK_CLIENT_ID="your-client-id"
SLACK_CLIENT_SECRET="your-client-secret"
```

### 4.4 Telegram Setup (Webhook)

**Step 1: Create Telegram Bot**
1. Open Telegram
2. Search for "@BotFather"
3. Send `/newbot`
4. Follow prompts to create bot
5. Copy the bot token

**Step 2: Set Webhook**
```bash
# Replace TOKEN and DOMAIN with your values
curl -X POST https://api.telegram.org/botTOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url":"https://your-domain.com/api/webhooks/telegram"}'
```

**Step 3: Add to .env.local**
```bash
TELEGRAM_BOT_TOKEN="your-bot-token"
```

### 4.5 WhatsApp Setup (Meta)

**Step 1: Create Meta App**
1. Go to https://developers.facebook.com
2. Create new app
3. Choose "Business" type
4. Fill in app details

**Step 2: Add WhatsApp Product**
1. In app dashboard, click "Add Product"
2. Find "WhatsApp" and click "Set Up"
3. Follow setup wizard

**Step 3: Get Credentials**
1. Go to "WhatsApp" → "API Setup"
2. Copy "Phone Number ID" and "Business Account ID"
3. Generate "Permanent Access Token"

**Step 4: Add to .env.local**
```bash
WHATSAPP_PHONE_ID="your-phone-id"
WHATSAPP_BUSINESS_ID="your-business-id"
WHATSAPP_ACCESS_TOKEN="your-access-token"
```

✅ **OAuth credentials are configured**

---

## Step 5: Testing the API

### 5.1 Test Authentication

```bash
# Register a new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!",
    "name": "Test User"
  }'

# Response should include:
# {
#   "user": { "id": "...", "email": "test@example.com", ... },
#   "token": "eyJhbGciOiJIUzI1NiIs..."
# }
```

### 5.2 Test Login

```bash
# Login with the user you just created
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!"
  }'

# Response should include token
# Save this token for testing other endpoints
```

### 5.3 Test Protected Endpoint

```bash
# Replace TOKEN with the token from login
TOKEN="your-jwt-token-here"

# Get user profile
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Should return your user profile
```

### 5.4 Test Message Creation

```bash
TOKEN="your-jwt-token-here"

# Create a test message
curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Test Message",
    "body": "This is a test message",
    "platform": "gmail",
    "priority": "high"
  }'

# Should return created message with ID
```

### 5.5 Test Message Retrieval

```bash
TOKEN="your-jwt-token-here"

# Get all messages
curl -X GET http://localhost:3000/api/messages \
  -H "Authorization: Bearer $TOKEN"

# Should return array of messages
```

### 5.6 Use Postman for Easier Testing

**Alternative: Use Postman (GUI)**

1. Download Postman: https://www.postman.com/downloads/
2. Import the API collection from documentation
3. Set environment variables (token, base URL)
4. Test endpoints with GUI

✅ **API is working and tested**

---

## Step 6: Hosting & Deployment

### 6.1 Choose Your Hosting Option

**Option A: Vercel** (Recommended - Easiest)
- Free tier: Unlimited deployments
- Automatic scaling
- Built-in CI/CD
- Best for: Next.js applications
- Cost: Free tier or $20+/month

**Option B: Railway** (Recommended - Simple)
- Free tier: $5/month credit
- Simple deployment
- PostgreSQL included
- Cost: Pay-as-you-go

**Option C: Heroku** (Alternative)
- Free tier: Removed (was free)
- Simple deployment
- Cost: $7+/month

**Option D: AWS** (Advanced)
- Free tier: 12 months
- Full control
- Complex setup
- Cost: Variable

### 6.2 Deploy to Vercel (Recommended)

**Step 1: Push Code to GitHub**

```bash
cd /home/code/ai-communication-hub

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: AI Communication Hub backend"

# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/ai-communication-hub.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Step 2: Connect to Vercel**

1. Go to https://vercel.com/dashboard
2. Click "Add New" → "Project"
3. Select "Import Git Repository"
4. Paste your GitHub repo URL
5. Click "Import"

**Step 3: Configure Environment Variables**

1. In Vercel project settings, go to "Environment Variables"
2. Add all variables from your `.env.local`:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - etc.
3. Click "Save"

**Step 4: Deploy**

1. Click "Deploy"
2. Wait for deployment to complete
3. You'll get a URL like: `https://ai-communication-hub.vercel.app`

**Step 5: Update OAuth Redirect URIs**

For each OAuth provider, update redirect URIs to use your Vercel domain:
- Google: `https://ai-communication-hub.vercel.app/api/auth/google/callback`
- Microsoft: `https://ai-communication-hub.vercel.app/api/auth/microsoft/callback`
- Slack: `https://ai-communication-hub.vercel.app/api/auth/slack/callback`

### 6.3 Deploy to Railway (Alternative)

**Step 1: Create Railway Account**
1. Go to https://railway.app
2. Sign up with GitHub
3. Create new project

**Step 2: Connect GitHub Repository**
1. Click "Deploy from GitHub"
2. Select your repository
3. Click "Deploy"

**Step 3: Add Environment Variables**
1. In Railway dashboard, go to "Variables"
2. Add all variables from `.env.local`
3. Click "Save"

**Step 4: Add PostgreSQL**
1. Click "Add Service" → "PostgreSQL"
2. Railway will automatically set `DATABASE_URL`

**Step 5: Deploy**
1. Railway automatically deploys on push to main
2. You'll get a URL like: `https://ai-communication-hub.up.railway.app`

✅ **Application is deployed to production**

---

## Step 7: Data Storage & Security

### 7.1 Database Backups

**Vercel Postgres**
- Automatic daily backups
- 30-day retention
- Accessible in Vercel dashboard

**Supabase**
- Automatic daily backups
- 7-day retention (free tier)
- Accessible in Supabase dashboard

**Manual Backup**
```bash
# Backup your database
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Restore from backup
psql $DATABASE_URL < backup-20260212.sql
```

### 7.2 Environment Variables Security

**DO NOT**:
- ❌ Commit `.env.local` to GitHub
- ❌ Share API keys in messages or emails
- ❌ Use same secrets for dev and production
- ❌ Store secrets in code comments

**DO**:
- ✅ Use `.env.local` for local development (already in .gitignore)
- ✅ Use platform's environment variable management (Vercel, Railway)
- ✅ Rotate secrets regularly
- ✅ Use different secrets for each environment
- ✅ Store secrets in a password manager

### 7.3 API Key Management

**For OAuth Credentials**:
1. Create separate credentials for development and production
2. Use different redirect URIs for each
3. Rotate secrets every 90 days
4. Revoke old credentials after rotation

**For API Keys** (OpenAI, SendGrid, etc.):
1. Create separate keys for dev and production
2. Set rate limits on production keys
3. Monitor usage in provider dashboards
4. Rotate keys every 6 months

### 7.4 Database Security

**Enable SSL/TLS**:
```bash
# Most managed databases (Vercel, Supabase) use SSL by default
# Verify in connection string: ?sslmode=require
```

**Restrict Access**:
- Only allow connections from your application
- Use IP whitelisting if available
- Never expose database credentials in client-side code

**Regular Maintenance**:
```bash
# Analyze database performance
ANALYZE;

# Vacuum to clean up dead rows
VACUUM;

# Check for unused indexes
SELECT * FROM pg_stat_user_indexes WHERE idx_scan = 0;
```

### 7.5 Application Security

**HTTPS Only**:
- Vercel and Railway automatically use HTTPS
- All API calls should use HTTPS in production

**CORS Configuration**:
```typescript
// In your API routes, set proper CORS headers
const allowedOrigins = [
  'https://your-domain.com',
  'https://app.your-domain.com'
];

if (allowedOrigins.includes(origin)) {
  // Allow request
}
```

**Rate Limiting**:
```typescript
// Implement rate limiting on API routes
// Example: 100 requests per 15 minutes per IP
```

**Input Validation**:
- All inputs are validated with Zod (already implemented)
- Never trust user input
- Sanitize before storing in database

✅ **Data storage and security are configured**

---

## Step 8: Going Live

### 8.1 Pre-Launch Checklist

- [ ] Database is configured and tested
- [ ] All environment variables are set
- [ ] OAuth credentials are configured
- [ ] API endpoints are tested
- [ ] Application is deployed to production
- [ ] SSL/HTTPS is enabled
- [ ] Backups are configured
- [ ] Error tracking (Sentry) is set up
- [ ] Monitoring is enabled
- [ ] Documentation is updated

### 8.2 Launch Steps

**Step 1: Final Testing**
```bash
# Test production API
curl https://your-domain.com/api/health

# Should return: { "status": "ok" }
```

**Step 2: Monitor Deployment**
1. Check Vercel/Railway dashboard for errors
2. Monitor error tracking (Sentry)
3. Check database performance
4. Monitor API response times

**Step 3: Announce Launch**
- Update documentation
- Notify users
- Share API documentation
- Provide support contact

### 8.3 Post-Launch Monitoring

**Daily**:
- Check error logs
- Monitor API performance
- Verify backups completed

**Weekly**:
- Review analytics
- Check database size
- Monitor costs

**Monthly**:
- Rotate API keys
- Review security logs
- Plan improvements

### 8.4 Scaling Considerations

**When to Scale**:
- API response time > 500ms
- Database CPU > 80%
- Storage > 80% capacity
- Concurrent users > 1000

**How to Scale**:
- Upgrade Vercel plan
- Add database replicas
- Implement caching (Redis)
- Optimize slow queries
- Add CDN for static assets

✅ **Application is live and monitored**

---

## Troubleshooting

### Database Connection Issues

**Error**: `ECONNREFUSED localhost:5432`

**Solution**:
```bash
# Check if PostgreSQL is running
psql --version

# Verify DATABASE_URL is correct
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### OAuth Redirect URI Mismatch

**Error**: `redirect_uri_mismatch`

**Solution**:
1. Check your `.env.local` has correct redirect URI
2. Verify OAuth provider has matching redirect URI
3. Ensure protocol (http vs https) matches
4. Check for trailing slashes

### JWT Token Errors

**Error**: `Invalid token` or `Token expired`

**Solution**:
```bash
# Verify JWT_SECRET is set
echo $JWT_SECRET

# Generate new token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### Deployment Failures

**Error**: `Build failed` on Vercel/Railway

**Solution**:
1. Check build logs in dashboard
2. Verify all dependencies are installed
3. Check for TypeScript errors: `npm run build`
4. Verify environment variables are set
5. Check for missing API keys

### API Returning 500 Errors

**Error**: `Internal Server Error`

**Solution**:
1. Check server logs: `npm run dev` and look for errors
2. Check database connection
3. Verify environment variables
4. Check error tracking (Sentry)
5. Review recent code changes

### Slow API Response

**Error**: API taking > 1 second to respond

**Solution**:
1. Check database query performance
2. Add indexes to frequently queried columns
3. Implement caching
4. Optimize N+1 queries
5. Monitor database CPU usage

---

## Next Steps

### Phase 2: Frontend Dashboard

Once backend is live:
1. Build React components
2. Connect to API endpoints
3. Implement authentication UI
4. Create message dashboard
5. Add task management UI

### Phase 3: OAuth Integration

Implement OAuth flows:
1. Gmail message sync
2. Outlook calendar integration
3. Slack channel monitoring
4. WhatsApp message ingestion
5. Telegram bot integration

### Phase 4: AI Features

Add AI capabilities:
1. Message summarization
2. Auto-reply generation
3. Task auto-generation
4. Sentiment analysis
5. Priority prediction

### Phase 5: Background Jobs

Implement async processing:
1. Message sync workers
2. Analytics updates
3. Notification sending
4. Data cleanup
5. Report generation

---

## Support & Resources

### Documentation
- API Reference: `API_DOCUMENTATION.md`
- Development Guide: `DEVELOPMENT.md`
- Deployment Guide: `DEPLOYMENT.md`
- Roadmap: `ROADMAP.md`

### External Resources
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- PostgreSQL Docs: https://www.postgresql.org/docs
- Vercel Docs: https://vercel.com/docs

### Getting Help
- Check `TROUBLESHOOTING.md` for common issues
- Review error logs in Sentry
- Check deployment logs in Vercel/Railway
- Email: ahmadbukhari4245@gmail.com

---

## Summary

You now have:
✅ Local development environment running  
✅ Database configured and tested  
✅ Environment variables set up  
✅ OAuth credentials configured  
✅ API tested and working  
✅ Application deployed to production  
✅ Data storage and security configured  
✅ Monitoring and backups in place  

**Next**: Follow the steps above in order, and you'll have a fully functional, production-ready AI Communication Hub!

---

**Questions?** Email: ahmadbukhari4245@gmail.com  
**Need help?** Check the troubleshooting section above  
**Ready to continue?** Move to Phase 2: Frontend Dashboard

