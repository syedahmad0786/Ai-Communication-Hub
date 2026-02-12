# AI Communication Hub - Troubleshooting Guide

Common issues and solutions for the AI Communication Hub.

## Table of Contents

1. [Setup Issues](#setup-issues)
2. [Database Issues](#database-issues)
3. [API Issues](#api-issues)
4. [Authentication Issues](#authentication-issues)
5. [Frontend Issues](#frontend-issues)
6. [Deployment Issues](#deployment-issues)
7. [Performance Issues](#performance-issues)
8. [Security Issues](#security-issues)

---

## Setup Issues

### Issue: Node.js Version Mismatch

**Error**: `Node.js version X is not supported`

**Solution**:
```bash
# Check current version
node --version

# Install Node.js 18+
# Using nvm (Node Version Manager)
nvm install 18
nvm use 18

# Or download from https://nodejs.org/
```

### Issue: Dependencies Won't Install

**Error**: `npm ERR! code ERESOLVE` or `npm ERR! ERESOLVE unable to resolve dependency tree`

**Solution**:
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install

# Or use legacy peer deps flag
npm install --legacy-peer-deps
```

### Issue: PostgreSQL Connection Failed

**Error**: `ECONNREFUSED 127.0.0.1:5432`

**Solution**:
```bash
# Check if PostgreSQL is running
psql --version

# Start PostgreSQL (macOS with Homebrew)
brew services start postgresql

# Start PostgreSQL (Linux)
sudo systemctl start postgresql

# Test connection
psql -h localhost -U $PGUSER -d postgres

# If connection still fails, check credentials
echo $PGUSER
echo $PGPASSWORD
```

### Issue: .env.local Not Being Read

**Error**: Environment variables are undefined

**Solution**:
```bash
# Verify .env.local exists
ls -la .env.local

# Check file contents
cat .env.local

# Restart dev server (required after .env changes)
npm run dev

# Verify variables are loaded
node -e "console.log(process.env.DATABASE_URL)"
```

---

## Database Issues

### Issue: Migration Failed

**Error**: `Migration failed` or `Error: P3005`

**Solution**:
```bash
# Check migration status
npx prisma migrate status

# View migration history
npx prisma migrate history

# Resolve failed migration
npx prisma migrate resolve --rolled-back migration_name

# Reset database (development only - DELETES ALL DATA)
npx prisma migrate reset

# If still failing, check database directly
psql $DATABASE_URL -c "\dt"  # List tables
```

### Issue: Prisma Client Out of Sync

**Error**: `Prisma Client was initialized with an outdated schema`

**Solution**:
```bash
# Regenerate Prisma Client
npx prisma generate

# Clear Prisma cache
rm -rf node_modules/.prisma

# Reinstall dependencies
npm install

# Restart dev server
npm run dev
```

### Issue: Database Connection Pool Exhausted

**Error**: `Error: connect ECONNREFUSED` or `too many connections`

**Solution**:
```typescript
// lib/db.ts - Ensure singleton pattern is used
import { PrismaClient } from '@prisma/client'

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Limit connection pool
    datasources: {
      db: {
        url: process.env.DATABASE_URL + '?connection_limit=5',
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Issue: Slow Database Queries

**Error**: API responses are slow

**Solution**:
```bash
# Analyze query performance
EXPLAIN ANALYZE SELECT * FROM messages WHERE userId = 'user-123';

# Add indexes for frequently queried fields
# In prisma/schema.prisma:
model Message {
  id     String @id @default(cuid())
  userId String
  
  @@index([userId])
  @@index([createdAt])
}

# Run migration
npx prisma migrate dev --name add_indexes

# Check index usage
SELECT * FROM pg_stat_user_indexes;
```

### Issue: Data Integrity Issues

**Error**: Foreign key constraint violations

**Solution**:
```bash
# Check referential integrity
psql $DATABASE_URL -c "
  SELECT constraint_name, table_name, column_name
  FROM information_schema.key_column_usage
  WHERE table_name = 'messages';
"

# Fix orphaned records
DELETE FROM messages WHERE userId NOT IN (SELECT id FROM users);

# Enable foreign key constraints
ALTER TABLE messages
ADD CONSTRAINT fk_messages_user
FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE;
```

---

## API Issues

### Issue: 401 Unauthorized on Protected Routes

**Error**: `{ "error": "Unauthorized" }`

**Solution**:
```bash
# Verify JWT token is being sent
curl -H "Authorization: Bearer <token>" http://localhost:3000/api/messages

# Check token validity
# Token should be in format: "Bearer <jwt-token>"

# Verify JWT_SECRET is set
echo $JWT_SECRET

# If token is expired, login again to get new token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'
```

### Issue: 400 Bad Request

**Error**: `{ "error": "Missing required fields" }`

**Solution**:
```bash
# Check request body is valid JSON
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "platform": "gmail",
    "content": "Test message",
    "senderName": "John",
    "senderEmail": "john@example.com"
  }'

# Verify all required fields are present
# Check API_DOCUMENTATION.md for required fields
```

### Issue: 500 Internal Server Error

**Error**: `{ "error": "Internal server error" }`

**Solution**:
```bash
# Check server logs
tail -f server.log

# Check console for errors
# Look for stack traces in terminal where dev server is running

# Verify database connection
psql $DATABASE_URL -c "SELECT 1"

# Check environment variables
env | grep -E "DATABASE_URL|JWT_SECRET|OPENAI"

# Enable detailed logging
# In lib/db.ts:
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
})
```

### Issue: CORS Errors

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:
```typescript
// app/api/route.ts - Add CORS headers
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const response = NextResponse.json({ data: 'test' })
  
  // Add CORS headers
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  return response
}

// Handle OPTIONS requests
export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}
```

### Issue: Rate Limiting

**Error**: `429 Too Many Requests`

**Solution**:
```typescript
// lib/rateLimit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
})

// Use in API route
export async function GET(request: Request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = await ratelimit.limit(ip)
  
  if (!success) {
    return new Response('Rate limited', { status: 429 })
  }
  
  // Continue with request
}
```

---

## Authentication Issues

### Issue: Login Fails

**Error**: `Invalid email or password`

**Solution**:
```bash
# Verify user exists in database
psql $DATABASE_URL -c "SELECT id, email FROM users WHERE email = 'user@example.com';"

# Check password hash
psql $DATABASE_URL -c "SELECT id, email, passwordHash FROM users WHERE email = 'user@example.com';"

# Reset password by updating hash
# First, generate new hash using bcrypt
node -e "
const bcrypt = require('bcrypt');
bcrypt.hash('newpassword', 10, (err, hash) => {
  console.log(hash);
});
"

# Update user password
psql $DATABASE_URL -c "
UPDATE users SET passwordHash = '\$2b\$10\$...' WHERE email = 'user@example.com';
"
```

### Issue: JWT Token Expired

**Error**: `Token expired` or `Invalid token`

**Solution**:
```bash
# Login again to get new token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Check token expiration in lib/auth.ts
# Default is 7 days - adjust JWT_EXPIRATION_DAYS if needed

# Decode token to check expiration
node -e "
const jwt = require('jsonwebtoken');
const token = 'your-token-here';
console.log(jwt.decode(token));
"
```

### Issue: OAuth Redirect URI Mismatch

**Error**: `redirect_uri_mismatch` or `Invalid redirect URI`

**Solution**:
```bash
# Verify redirect URI matches exactly in OAuth provider settings
# Check for:
# - Protocol (http vs https)
# - Domain (localhost vs yourdomain.com)
# - Port (3000 vs 8000)
# - Path (/api/auth/callback/gmail vs /callback)

# Example correct URIs:
# Development: http://localhost:3000/api/auth/callback/gmail
# Production: https://yourdomain.com/api/auth/callback/gmail

# Update in OAuth provider:
# 1. Go to provider's console (Google Cloud, Azure, etc.)
# 2. Find OAuth settings
# 3. Update redirect URI to match exactly
# 4. Save changes
# 5. Restart dev server
```

---

## Frontend Issues

### Issue: Page Won't Load

**Error**: Blank page or infinite loading

**Solution**:
```bash
# Check browser console for errors (F12)
# Look for JavaScript errors or network errors

# Check if dev server is running
ps aux | grep "next dev"

# Restart dev server
npm run dev

# Clear browser cache
# Ctrl+Shift+Delete (Windows/Linux) or Cmd+Shift+Delete (Mac)

# Check for infinite loops in useEffect
# Make sure dependencies array is correct
useEffect(() => {
  // code
}, [dependency]) // Include all dependencies
```

### Issue: Styling Not Applied

**Error**: Tailwind CSS classes not working

**Solution**:
```bash
# Verify Tailwind CSS is configured
cat tailwind.config.js

# Check globals.css has Tailwind directives
cat app/globals.css

# Rebuild Tailwind CSS
npm run build

# Clear Next.js cache
rm -rf .next

# Restart dev server
npm run dev

# Check if class names are correct
# Tailwind doesn't support dynamic class names:
# ❌ className={`text-${color}`}
# ✅ className={color === 'red' ? 'text-red-500' : 'text-blue-500'}
```

### Issue: Images Not Loading

**Error**: Broken image icons or 404 errors

**Solution**:
```bash
# Verify image path is correct
# Images should be in /public directory
ls -la public/images/

# Check image URL in code
# ✅ Correct: <Image src="/images/logo.png" />
# ❌ Wrong: <Image src="images/logo.png" />

# Verify image file exists
file public/images/logo.png

# Check Next.js Image component is used
import Image from 'next/image'

<Image
  src="/images/logo.png"
  alt="Logo"
  width={200}
  height={60}
/>
```

### Issue: Component Not Rendering

**Error**: Component doesn't appear on page

**Solution**:
```typescript
// Check component is imported and used
import { MyComponent } from '@/components/MyComponent'

export default function Page() {
  return <MyComponent /> // Make sure it's included
}

// Check for conditional rendering
{showComponent && <MyComponent />}

// Check for errors in component
// Look for console errors (F12)

// Verify component exports correctly
export function MyComponent() {
  return <div>Component</div>
}

// Not:
export default MyComponent // Use named export
```

### Issue: Form Submission Fails

**Error**: Form doesn't submit or shows error

**Solution**:
```typescript
// Verify form has proper structure
<form onSubmit={handleSubmit}>
  <input type="text" name="field" />
  <button type="submit">Submit</button>
</form>

// Check for validation errors
// Use React Hook Form + Zod for validation
const form = useForm({
  resolver: zodResolver(schema),
})

// Check API endpoint is correct
const response = await fetch('/api/endpoint', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

// Check for CORS errors (F12 Console)
// Check for network errors (F12 Network tab)
```

---

## Deployment Issues

### Issue: Build Fails

**Error**: `npm run build` fails

**Solution**:
```bash
# Check for TypeScript errors
npx tsc --noEmit

# Check for build errors
npm run build

# Look for specific error messages
# Common issues:
# - Missing environment variables
# - TypeScript type errors
# - Missing dependencies

# Fix TypeScript errors
# Review error messages and fix types

# Verify all dependencies are installed
npm install

# Clear build cache
rm -rf .next

# Try building again
npm run build
```

### Issue: Environment Variables Not Set

**Error**: `undefined` values for environment variables

**Solution**:
```bash
# Verify .env.local exists and has values
cat .env.local

# For Vercel deployment:
# 1. Go to Vercel Dashboard
# 2. Select project
# 3. Settings → Environment Variables
# 4. Add all variables
# 5. Redeploy

# For other platforms:
# Set environment variables in platform's dashboard
# Or use .env file in deployment

# Verify variables are accessible
node -e "console.log(process.env.DATABASE_URL)"
```

### Issue: Database Connection in Production

**Error**: `ECONNREFUSED` or `connection timeout`

**Solution**:
```bash
# Verify DATABASE_URL is correct
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"

# Check firewall rules
# Ensure production database allows connections from app server

# For managed databases:
# - Verify IP whitelist includes app server
# - Check security groups/firewall rules
# - Verify credentials are correct

# For Vercel Postgres:
vercel postgres connect

# For AWS RDS:
# Check security group allows inbound on port 5432
```

### Issue: Deployment Hangs

**Error**: Deployment takes too long or times out

**Solution**:
```bash
# Check build logs
vercel logs

# Optimize build:
# - Remove unused dependencies
# - Optimize images
# - Check for large files

# Increase timeout (if supported by platform)
# For Vercel: Settings → Build & Development Settings → Timeout

# Check for infinite loops in build
# Review code for issues that might cause long builds
```

---

## Performance Issues

### Issue: Slow API Responses

**Error**: API takes >1 second to respond

**Solution**:
```bash
# Profile database queries
EXPLAIN ANALYZE SELECT * FROM messages WHERE userId = 'user-123';

# Add indexes
# In prisma/schema.prisma:
model Message {
  id     String @id @default(cuid())
  userId String
  
  @@index([userId])
}

# Use pagination
# Don't fetch all records at once
const messages = await prisma.message.findMany({
  take: 50,
  skip: 0,
})

# Select only needed fields
const messages = await prisma.message.findMany({
  select: {
    id: true,
    content: true,
    // Don't select large fields if not needed
  },
})

# Enable query caching
# Use Redis for frequently accessed data
```

### Issue: High Memory Usage

**Error**: `JavaScript heap out of memory`

**Solution**:
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm run dev

# Optimize code:
# - Avoid loading all data into memory
# - Use streaming for large responses
# - Implement pagination

# Check for memory leaks
# Use Node.js profiler
node --inspect app.js

# Monitor memory usage
ps aux | grep node
```

### Issue: Slow Frontend

**Error**: Page is slow to load or interact with

**Solution**:
```bash
# Check bundle size
npm run build
# Look for large dependencies

# Optimize images
# Use Next.js Image component
# Compress images before uploading

# Implement code splitting
# Use dynamic imports for large components
import dynamic from 'next/dynamic'

const HeavyComponent = dynamic(() => import('@/components/Heavy'))

// Implement lazy loading
// Use React.lazy for route-based code splitting

// Check for unnecessary re-renders
// Use React DevTools Profiler
```

---

## Security Issues

### Issue: Sensitive Data Exposed

**Error**: API keys or passwords visible in code/logs

**Solution**:
```bash
# Never commit .env.local
# Verify it's in .gitignore
cat .gitignore | grep ".env"

# Remove exposed secrets
# 1. Rotate all exposed API keys
# 2. Update .env with new keys
# 3. Force push to remove from history (if already committed)

# Use environment variables for all secrets
# ✅ Correct:
const apiKey = process.env.OPENAI_API_KEY

# ❌ Wrong:
const apiKey = "sk-1234567890"

# Check git history for exposed secrets
git log --all --full-history -- .env.local
```

### Issue: SQL Injection

**Error**: Malicious SQL in database queries

**Solution**:
```typescript
// Always use Prisma (prevents SQL injection)
// ✅ Safe - Prisma handles escaping
const user = await prisma.user.findUnique({
  where: { email: userInput },
})

// ❌ Unsafe - Raw SQL
const user = await prisma.$queryRaw`SELECT * FROM users WHERE email = ${userInput}`

// If using raw SQL, use parameterized queries
const user = await prisma.$queryRaw`
  SELECT * FROM users WHERE email = ${userInput}
`
```

### Issue: XSS (Cross-Site Scripting)

**Error**: Malicious scripts executed in browser

**Solution**:
```typescript
// Always escape user input
// ✅ Safe - React escapes by default
<div>{userInput}</div>

// ❌ Unsafe - dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// If you must use dangerouslySetInnerHTML, sanitize first
import DOMPurify from 'dompurify'

<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userInput) }} />
```

### Issue: CSRF (Cross-Site Request Forgery)

**Error**: Unauthorized requests from other sites

**Solution**:
```typescript
// Verify origin header
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  
  // Verify origin is allowed
  if (origin !== process.env.NEXT_PUBLIC_APP_URL) {
    return NextResponse.json(
      { error: 'CSRF validation failed' },
      { status: 403 }
    )
  }
  
  // Continue with request
}

// Use SameSite cookies
// In next.config.js:
module.exports = {
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        {
          key: 'Set-Cookie',
          value: 'SameSite=Strict',
        },
      ],
    },
  ],
}
```

---

## Getting Help

If you can't find a solution:

1. **Check documentation**:
   - README.md
   - API_DOCUMENTATION.md
   - DEPLOYMENT.md
   - DEVELOPMENT.md

2. **Search online**:
   - GitHub issues
   - Stack Overflow
   - Official documentation

3. **Enable debugging**:
   - Check console logs (F12)
   - Check server logs
   - Enable Prisma logging

4. **Contact support**:
   - Email: ahmadbukhari4245@gmail.com
   - Include error message and steps to reproduce

---

## Quick Reference

### Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm start                # Start production server

# Database
npx prisma migrate dev   # Create and run migration
npx prisma studio       # Open database UI
npx prisma generate     # Generate Prisma Client

# Testing
npm test                 # Run tests
npm test -- --watch     # Run tests in watch mode

# Linting
npm run lint             # Run ESLint
npm run format           # Format code with Prettier

# Deployment
npm run build            # Build for deployment
vercel deploy            # Deploy to Vercel
```

### Useful Files

- `.env.local` - Local environment variables
- `prisma/schema.prisma` - Database schema
- `app/api/` - API routes
- `components/` - React components
- `lib/db.ts` - Database client
- `lib/auth.ts` - Authentication utilities

### Important URLs

- Development: `http://localhost:3000`
- Prisma Studio: `http://localhost:5555`
- API Base: `http://localhost:3000/api`
- Database: `postgresql://user:password@localhost:5432/ai_communication_hub`
