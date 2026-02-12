# AI Communication Hub - Quick Start Guide

Get the AI Communication Hub up and running in 5 minutes.

## Prerequisites

- Node.js 18+ (`node --version`)
- PostgreSQL 12+ (running on localhost:5432)
- Git
- npm or bun

## 5-Minute Setup

### Step 1: Clone & Install (1 min)

```bash
cd /home/code/ai-communication-hub
npm install
```

### Step 2: Database Setup (2 min)

```bash
# Create database
createdb -h localhost -U $PGUSER ai_communication_hub

# Run migrations
npx prisma migrate dev --name init
```

### Step 3: Environment Variables (1 min)

```bash
# Copy template
cp .env.example .env.local

# Edit with your values (minimal setup)
nano .env.local
```

**Minimum required values**:
```env
DATABASE_URL="postgresql://$PGUSER:$PGPASSWORD@localhost:5432/ai_communication_hub"
JWT_SECRET="your-secret-key-here-minimum-32-characters"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: Start Server (1 min)

```bash
npm run dev
```

Server runs at: **http://localhost:3000**

## First Steps

### 1. Register User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Save the token** from response (you'll need it for API calls)

### 3. Create Message

```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "platform": "gmail",
    "subject": "Test Message",
    "content": "This is a test message",
    "senderName": "John Doe",
    "senderEmail": "john@example.com",
    "priority": "high"
  }'
```

### 4. Fetch Messages

```bash
curl -X GET http://localhost:3000/api/messages \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
ai-communication-hub/
├── app/
│   ├── api/              # API routes
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── globals.css       # Global styles
├── components/           # React components
├── lib/
│   ├── db.ts            # Database client
│   ├── auth.ts          # Auth utilities
│   └── types.ts         # TypeScript types
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── migrations/      # Database migrations
├── public/              # Static files
├── .env.example         # Environment template
├── .env.local           # Local env (git ignored)
├── package.json
└── README.md
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server (http://localhost:3000)
npm run build            # Build for production
npm start                # Start production server

# Database
npx prisma studio       # Open database UI (http://localhost:5555)
npx prisma migrate dev   # Create migration
npx prisma migrate reset # Reset database (dev only)

# Code Quality
npm run lint             # Check for errors
npm run format           # Format code
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Messages
- `GET /api/messages` - List messages
- `POST /api/messages` - Create message
- `GET /api/messages/[id]` - Get message details
- `PATCH /api/messages/[id]` - Update message
- `DELETE /api/messages/[id]` - Delete message

### Tasks
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks/[id]` - Get task details
- `PATCH /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### User
- `GET /api/user` - Get profile
- `PATCH /api/user` - Update profile

### Accounts
- `GET /api/accounts` - List connected accounts
- `POST /api/accounts` - Connect account
- `GET /api/accounts/[id]` - Get account details
- `PATCH /api/accounts/[id]` - Update account
- `DELETE /api/accounts/[id]` - Disconnect account

### Analytics
- `GET /api/analytics` - Get analytics data

### Webhooks
- `POST /api/webhooks/sync` - Sync messages webhook
- `GET /api/webhooks/sync` - Health check

## Database Schema

### Core Models

**User** - User accounts
- id, email, name, passwordHash, createdAt, updatedAt

**Message** - Aggregated messages
- id, userId, platform, subject, content, senderName, senderEmail, isRead, isArchived, priority, aiSummary, receivedAt

**Task** - Auto-generated tasks
- id, userId, title, description, priority, isCompleted, isArchived, dueDate, messageId

**ConnectedAccount** - OAuth accounts
- id, userId, platform, email, displayName, isActive, lastSyncedAt

**SuggestedReply** - AI reply suggestions
- id, messageId, content, confidence

**SyncLog** - Sync history
- id, userId, platform, messageCount, status, syncedAt

## Environment Variables

### Required
```env
DATABASE_URL=postgresql://user:password@localhost:5432/ai_communication_hub
JWT_SECRET=your-secret-key-minimum-32-characters
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Optional (for features)
```env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GMAIL_CLIENT_ID=...
GMAIL_CLIENT_SECRET=...
OUTLOOK_CLIENT_ID=...
OUTLOOK_CLIENT_SECRET=...
SLACK_CLIENT_ID=...
SLACK_CLIENT_SECRET=...
```

See `.env.example` for complete list.

## Troubleshooting

### Database Connection Failed
```bash
# Check PostgreSQL is running
psql -h localhost -U $PGUSER -d postgres

# Check credentials
echo $PGUSER
echo $PGPASSWORD
```

### Port 3000 Already in Use
```bash
# Use different port
PORT=3001 npm run dev

# Or kill process using port 3000
lsof -ti:3000 | xargs kill -9
```

### Environment Variables Not Loading
```bash
# Restart dev server after changing .env.local
npm run dev

# Verify variables are set
node -e "console.log(process.env.DATABASE_URL)"
```

### Migration Failed
```bash
# Check migration status
npx prisma migrate status

# Reset database (development only)
npx prisma migrate reset
```

## Next Steps

1. **Read Documentation**:
   - [README.md](./README.md) - Project overview
   - [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - API reference
   - [DEVELOPMENT.md](./DEVELOPMENT.md) - Development guide
   - [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide

2. **Set Up OAuth** (optional):
   - Get API keys from Gmail, Outlook, Slack
   - Update `.env.local` with credentials
   - Implement OAuth callback routes

3. **Integrate AI Services** (optional):
   - Get OpenAI or Anthropic API key
   - Implement message summarization
   - Implement reply suggestions

4. **Build Frontend** (optional):
   - Create dashboard components
   - Implement message list view
   - Add task management UI

5. **Deploy** (when ready):
   - See [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Deploy to Vercel, AWS, or your preferred platform

## Support

- **Documentation**: See README.md and other guides
- **Issues**: Check [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Questions**: Contact ahmadbukhari4245@gmail.com

## Key Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview and setup |
| `API_DOCUMENTATION.md` | Complete API reference |
| `DEVELOPMENT.md` | Development guide and best practices |
| `DEPLOYMENT.md` | Deployment instructions |
| `TROUBLESHOOTING.md` | Common issues and solutions |
| `QUICKSTART.md` | This file - quick setup guide |
| `.env.example` | Environment variables template |
| `prisma/schema.prisma` | Database schema |
| `app/api/` | API route handlers |
| `lib/db.ts` | Database client |
| `lib/auth.ts` | Authentication utilities |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  - Dashboard UI (React components)                       │
│  - Message list, tasks, analytics                        │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│                  API Routes (Next.js)                    │
│  - /api/auth/* - Authentication                         │
│  - /api/messages/* - Message management                 │
│  - /api/tasks/* - Task management                       │
│  - /api/accounts/* - Connected accounts                 │
│  - /api/webhooks/* - External integrations              │
└──────────────────────┬──────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────┐
│              Database (PostgreSQL)                       │
│  - Users, Messages, Tasks, Accounts, etc.               │
└─────────────────────────────────────────────────────────┘

External Integrations:
├── Gmail (OAuth + API)
├── Outlook (OAuth + API)
├── Slack (OAuth + API)
├── WhatsApp (API)
├── Teams (OAuth + API)
├── Telegram (Bot API)
├── OpenAI (AI summarization)
└── Anthropic (AI replies)
```

## Performance Tips

- Use pagination for large datasets
- Add database indexes for frequently queried fields
- Implement caching for API responses
- Optimize images using Next.js Image component
- Use lazy loading for components

## Security Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Never commit .env.local to git
- [ ] Use HTTPS in production
- [ ] Validate all user inputs
- [ ] Use environment variables for API keys
- [ ] Implement rate limiting
- [ ] Enable CORS properly
- [ ] Use parameterized queries (Prisma handles this)

## What's Included

✅ **Backend**:
- Next.js API routes
- PostgreSQL database with Prisma ORM
- JWT authentication
- Message aggregation API
- Task management API
- Connected accounts management
- Analytics API
- Webhook support

✅ **Database**:
- User management
- Message storage
- Task tracking
- Connected account credentials
- Suggested replies
- Sync logs

✅ **Documentation**:
- README with setup instructions
- API documentation
- Development guide
- Deployment guide
- Troubleshooting guide
- This quick start guide

## What's Not Included (Yet)

- Frontend dashboard UI (ready to build)
- OAuth integrations (ready to implement)
- AI summarization (ready to integrate)
- Background job system (ready to add)
- Email notifications (ready to implement)
- Mobile app (ready to build)

## Ready to Build?

1. Start dev server: `npm run dev`
2. Open http://localhost:3000
3. Register a test user
4. Create test messages via API
5. Build frontend components
6. Integrate OAuth providers
7. Add AI features
8. Deploy to production

Happy building! 🚀
