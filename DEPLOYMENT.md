# AI Communication Hub - Deployment Guide

Complete guide for deploying the AI Communication Hub to production.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Migration](#database-migration)
4. [Vercel Deployment](#vercel-deployment)
5. [Alternative Hosting](#alternative-hosting)
6. [Post-Deployment](#post-deployment)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

Before deploying to production, verify:

### Code Quality
- [ ] All TypeScript errors resolved
- [ ] No console errors or warnings
- [ ] All API endpoints tested
- [ ] Database migrations tested locally
- [ ] Environment variables documented

### Security
- [ ] JWT_SECRET changed to strong random value (32+ characters)
- [ ] All API keys secured (not in code)
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (Prisma handles this)
- [ ] HTTPS enforced in production

### Performance
- [ ] Images optimized (using Next.js Image component)
- [ ] Database indexes created for frequently queried fields
- [ ] API response times acceptable
- [ ] Bundle size analyzed and optimized
- [ ] Caching strategy implemented

### Testing
- [ ] All API endpoints tested
- [ ] Authentication flow tested
- [ ] OAuth integrations tested (if applicable)
- [ ] Database operations tested
- [ ] Error handling verified
- [ ] Mobile responsiveness verified

### Documentation
- [ ] README.md complete and accurate
- [ ] API_DOCUMENTATION.md complete
- [ ] Environment variables documented (.env.example)
- [ ] Deployment instructions clear
- [ ] Runbook for common issues created

---

## Environment Setup

### 1. Production Database

**Option A: Managed PostgreSQL (Recommended)**

Use a managed PostgreSQL service for reliability and backups:

**Vercel Postgres** (if using Vercel):
```bash
# Install Vercel CLI
npm i -g vercel

# Link project to Vercel
vercel link

# Create Postgres database
vercel postgres create

# Get connection string
vercel env pull
```

**AWS RDS**:
1. Go to AWS RDS Console
2. Create PostgreSQL instance
3. Configure security groups
4. Get connection string: `postgresql://user:password@host:5432/dbname`

**Supabase** (PostgreSQL + Auth):
1. Go to https://supabase.com/
2. Create new project
3. Get connection string from project settings
4. Includes built-in auth (optional)

**DigitalOcean Managed Database**:
1. Go to DigitalOcean console
2. Create PostgreSQL cluster
3. Get connection string
4. Configure firewall rules

### 2. Update Environment Variables

Create `.env.production` with production values:

```bash
# Database (use production database URL)
DATABASE_URL="postgresql://user:password@prod-host:5432/ai_communication_hub"

# JWT Secret (generate strong random value)
JWT_SECRET="$(openssl rand -base64 32)"

# OAuth Credentials (update redirect URIs for production domain)
GMAIL_CLIENT_ID="prod-gmail-client-id"
GMAIL_CLIENT_SECRET="prod-gmail-client-secret"
GMAIL_REDIRECT_URI="https://yourdomain.com/api/auth/callback/gmail"

# Similar for other OAuth providers...

# API Keys
OPENAI_API_KEY="sk-prod-key"
ANTHROPIC_API_KEY="sk-ant-prod-key"

# App Configuration
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NODE_ENV="production"

# Monitoring
SENTRY_DSN="https://your-sentry-dsn@sentry.io/project-id"
```

### 3. Generate Strong JWT Secret

```bash
# Generate 32-character random string
openssl rand -base64 32

# Output example: "aBcDeFgHiJkLmNoPqRsTuVwXyZ1234567890=="
# Use this as JWT_SECRET in production
```

### 4. Update OAuth Redirect URIs

For each OAuth provider, update redirect URIs to production domain:

**Gmail**:
- Old: `http://localhost:3000/api/auth/callback/gmail`
- New: `https://yourdomain.com/api/auth/callback/gmail`

**Outlook**:
- Old: `http://localhost:3000/api/auth/callback/outlook`
- New: `https://yourdomain.com/api/auth/callback/outlook`

**Slack**:
- Old: `http://localhost:3000/api/auth/callback/slack`
- New: `https://yourdomain.com/api/auth/callback/slack`

---

## Database Migration

### 1. Create Production Database

```bash
# Using Vercel Postgres
vercel postgres create

# Or using your managed database provider
# Create empty database named: ai_communication_hub
```

### 2. Run Migrations

```bash
# Set production database URL
export DATABASE_URL="postgresql://user:password@prod-host:5432/ai_communication_hub"

# Run migrations
npx prisma migrate deploy

# Verify schema
npx prisma db push
```

### 3. Seed Initial Data (Optional)

Create `prisma/seed.ts` for initial data:

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Add initial data if needed
  console.log('Database seeded')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Run seed:
```bash
npx prisma db seed
```

### 4. Backup Strategy

**Automated Backups**:
- Enable automatic backups on managed database
- Retention: 30 days minimum
- Test restore process monthly

**Manual Backups**:
```bash
# Backup database
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Restore from backup
psql $DATABASE_URL < backup-20240212.sql
```

---

## Vercel Deployment

### 1. Connect Repository

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Link project
vercel link

# Follow prompts to connect GitHub repository
```

### 2. Configure Environment Variables

**Option A: Via CLI**
```bash
# Add environment variables
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add OPENAI_API_KEY
# ... add all other variables
```

**Option B: Via Dashboard**
1. Go to Vercel Dashboard
2. Select project
3. Settings → Environment Variables
4. Add all variables from `.env.example`
5. Set for: Production, Preview, Development

### 3. Configure Build Settings

**Vercel automatically detects Next.js**, but verify:

1. Go to Settings → Build & Development Settings
2. Build Command: `npm run build` (default)
3. Output Directory: `.next` (default)
4. Install Command: `npm install` (default)

### 4. Deploy

```bash
# Deploy to production
vercel --prod

# Or push to main branch (if auto-deploy enabled)
git push origin main
```

### 5. Verify Deployment

```bash
# Check deployment status
vercel list

# View logs
vercel logs

# Test API endpoints
curl https://yourdomain.com/api/health
```

---

## Alternative Hosting

### AWS Amplify

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

### Render

1. Go to https://render.com/
2. Create new Web Service
3. Connect GitHub repository
4. Configure environment variables
5. Deploy

### DigitalOcean App Platform

1. Go to DigitalOcean console
2. Create new App
3. Connect GitHub repository
4. Configure environment variables
5. Deploy

### Self-Hosted (VPS)

**Using Ubuntu VPS**:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Clone repository
git clone https://github.com/yourusername/ai-communication-hub.git
cd ai-communication-hub

# Install dependencies
npm install

# Build application
npm run build

# Create .env.production with production values
nano .env.production

# Run migrations
DATABASE_URL="..." npx prisma migrate deploy

# Start application
npm start

# Use PM2 for process management
npm install -g pm2
pm2 start "npm start" --name "ai-hub"
pm2 startup
pm2 save
```

**Using Docker**:

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
```

Build and run:
```bash
# Build image
docker build -t ai-communication-hub .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e JWT_SECRET="..." \
  ai-communication-hub
```

---

## Post-Deployment

### 1. Verify Production Environment

```bash
# Test API endpoints
curl https://yourdomain.com/api/health

# Test authentication
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'

# Check database connection
# (Add health check endpoint if needed)
```

### 2. Set Up Monitoring

**Sentry (Error Tracking)**:
1. Go to https://sentry.io/
2. Create new project
3. Get DSN
4. Add to environment variables: `SENTRY_DSN`

**Vercel Analytics** (if using Vercel):
- Automatically enabled
- View in Vercel Dashboard

**LogRocket** (Session Replay):
1. Go to https://logrocket.com/
2. Create new project
3. Get ID
4. Add to environment variables: `LOGROCKET_ID`

### 3. Set Up Logging

**Structured Logging**:
```typescript
// lib/logger.ts
export function log(level: string, message: string, data?: any) {
  const timestamp = new Date().toISOString()
  console.log(JSON.stringify({
    timestamp,
    level,
    message,
    ...data,
  }))
}

// Usage
log('info', 'User logged in', { userId: '123' })
log('error', 'Database error', { error: err.message })
```

### 4. Set Up Alerts

**Email Alerts**:
- Configure Sentry to send email on errors
- Set up critical error notifications

**Slack Alerts**:
- Integrate Sentry with Slack
- Get notifications in Slack channel

**Uptime Monitoring**:
- Use UptimeRobot or similar
- Monitor API endpoints
- Get alerts if service goes down

### 5. Configure CDN (Optional)

**Cloudflare** (recommended):
1. Go to https://cloudflare.com/
2. Add your domain
3. Update nameservers
4. Enable caching
5. Set up security rules

Benefits:
- Faster content delivery
- DDoS protection
- SSL/TLS encryption
- Caching for static assets

---

## Monitoring & Maintenance

### Daily Tasks

- [ ] Check error logs (Sentry)
- [ ] Monitor API response times
- [ ] Check database performance
- [ ] Review user feedback

### Weekly Tasks

- [ ] Review analytics
- [ ] Check security alerts
- [ ] Update dependencies (if needed)
- [ ] Test backup/restore process

### Monthly Tasks

- [ ] Review performance metrics
- [ ] Analyze user behavior
- [ ] Plan feature releases
- [ ] Security audit
- [ ] Database optimization

### Quarterly Tasks

- [ ] Major version updates
- [ ] Infrastructure review
- [ ] Cost optimization
- [ ] Disaster recovery drill

### Performance Monitoring

**Key Metrics**:
- API response time (target: <200ms)
- Database query time (target: <100ms)
- Error rate (target: <0.1%)
- Uptime (target: 99.9%)

**Tools**:
- Vercel Analytics (if using Vercel)
- New Relic
- DataDog
- Prometheus + Grafana

### Database Maintenance

```bash
# Analyze query performance
EXPLAIN ANALYZE SELECT * FROM messages WHERE userId = '123';

# Vacuum and analyze
VACUUM ANALYZE;

# Check index usage
SELECT * FROM pg_stat_user_indexes;

# Monitor connections
SELECT count(*) FROM pg_stat_activity;
```

### Security Updates

```bash
# Check for vulnerable dependencies
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update

# Check for outdated packages
npm outdated
```

---

## Troubleshooting

### Database Connection Issues

**Error**: `ECONNREFUSED`

**Solutions**:
1. Verify DATABASE_URL is correct
2. Check database is running
3. Verify firewall rules allow connection
4. Check credentials are correct

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### Migration Errors

**Error**: `Migration failed`

**Solutions**:
1. Check migration file syntax
2. Verify database state
3. Reset database (development only)

```bash
# Reset database (CAUTION: deletes all data)
npx prisma migrate reset

# View migration status
npx prisma migrate status

# Resolve migration conflicts
npx prisma migrate resolve --rolled-back migration_name
```

### API Errors

**Error**: `500 Internal Server Error`

**Solutions**:
1. Check server logs
2. Verify environment variables
3. Check database connection
4. Review error tracking (Sentry)

```bash
# View Vercel logs
vercel logs

# View local logs
tail -f server.log
```

### OAuth Issues

**Error**: `Invalid redirect URI`

**Solutions**:
1. Verify redirect URI matches exactly (including protocol and port)
2. Check OAuth provider settings
3. Verify API keys are correct
4. Check CORS configuration

### Performance Issues

**Slow API responses**:
1. Check database query performance
2. Add database indexes
3. Implement caching
4. Optimize API endpoints

```bash
# Analyze slow queries
EXPLAIN ANALYZE SELECT * FROM messages WHERE userId = '123';

# Add index
CREATE INDEX idx_messages_user_id ON messages(userId);
```

### Memory Issues

**Error**: `JavaScript heap out of memory`

**Solutions**:
1. Increase Node.js memory limit
2. Optimize code (reduce memory usage)
3. Implement pagination for large datasets
4. Use streaming for large responses

```bash
# Increase memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

---

## Rollback Procedure

If deployment has critical issues:

```bash
# Vercel rollback
vercel rollback

# Or redeploy previous version
vercel --prod --target production
```

**Database Rollback**:
```bash
# Restore from backup
psql $DATABASE_URL < backup-20240212.sql

# Or rollback migration
npx prisma migrate resolve --rolled-back migration_name
```

---

## Production Checklist

Before going live:

- [ ] Database backed up
- [ ] Monitoring configured
- [ ] Error tracking enabled
- [ ] Logging configured
- [ ] SSL/TLS certificate installed
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] API keys secured
- [ ] OAuth redirect URIs updated
- [ ] Environment variables set
- [ ] Migrations run successfully
- [ ] API endpoints tested
- [ ] Authentication tested
- [ ] Database performance verified
- [ ] Backup/restore tested
- [ ] Disaster recovery plan documented
- [ ] Team trained on deployment process
- [ ] Runbook created for common issues

---

## Support

For deployment issues:
- Check Vercel documentation: https://vercel.com/docs
- Check Next.js documentation: https://nextjs.org/docs
- Check Prisma documentation: https://www.prisma.io/docs/
- Contact: ahmadbukhari4245@gmail.com
