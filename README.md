# AI Communication Hub

An AI-powered communication platform that aggregates messages from multiple platforms (Gmail, Outlook, Slack, WhatsApp, Microsoft Teams, Telegram) into a unified inbox with AI summarization, smart reply suggestions, auto-generated tasks, and analytics.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 15.5 (App Router, Turbopack) |
| **Language** | TypeScript 5 (strict mode) |
| **Frontend** | React 19, Tailwind CSS 4, shadcn/ui |
| **State** | Zustand 5 |
| **Database** | PostgreSQL 12+ with Prisma 5 ORM |
| **Auth** | JWT (jsonwebtoken + bcrypt) |
| **Charts** | Recharts 2.15 |
| **Validation** | Zod 4, React Hook Form 7 |
| **Deployment** | Vercel (recommended) |

## Features

### Implemented (Phase 1)

- **20+ REST API endpoints** covering messages, tasks, accounts, analytics, and webhooks
- **JWT authentication** with secure registration and login
- **PostgreSQL database** with 8 normalized models and migrations
- **Webhook ingestion** for multi-platform message sync (HMAC-SHA256 verification)
- **Dashboard UI** with tab-based navigation (Inbox, Tasks, Replies, Platforms, Analytics)
- **53 shadcn/ui components** pre-configured

### Planned

- OAuth integration for Gmail, Outlook, and Slack (Phase 2)
- AI summarization and smart reply suggestions via OpenAI/Anthropic (Phase 2)
- Automatic task extraction from messages (Phase 2)
- Background job system with Bull/Redis (Phase 3)
- Self-learning system, mobile app, browser extension (Phase 3)

## Project Structure

```
app/
  api/
    auth/register/          POST   - User registration
    auth/login/             POST   - User login
    messages/               GET/POST - List & create messages
    messages/[id]/          GET/PATCH/DELETE - Message operations
    messages/[id]/replies/  GET/POST - Suggested replies
    tasks/                  GET/POST - List & create tasks
    tasks/[id]/             GET/PATCH/DELETE - Task operations
    accounts/               GET/POST - Connected accounts
    accounts/[id]/          GET/PATCH/DELETE - Account operations
    user/                   GET/PATCH - User profile
    analytics/              GET    - Analytics data
    webhooks/sync/          POST/GET - Webhook sync & health check
  layout.tsx                Root layout
  page.tsx                  Dashboard page
  globals.css               Global styles
components/
  layout/                   Header, Sidebar
  sections/                 MessageList, TodoList, SuggestedReplies, Analytics, PlatformIntegrations
  ui/                       53 shadcn/ui components
hooks/                      Custom React hooks
lib/
  db.ts                     Prisma client singleton
  auth.ts                   JWT verification utilities
  types.ts                  Shared TypeScript types
prisma/
  schema.prisma             8 models (User, ConnectedAccount, Message, Task, SuggestedReply, WebhookEvent, SyncLog, Analytics)
  migrations/               Database migrations
```

## Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or bun

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and set at minimum:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ai_communication_hub"
JWT_SECRET="change-this-to-a-strong-random-value"
```

Optional variables for platform integrations:

```env
GMAIL_CLIENT_ID=
GMAIL_CLIENT_SECRET=
OUTLOOK_CLIENT_ID=
OUTLOOK_CLIENT_SECRET=
SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
WHATSAPP_API_KEY=
TELEGRAM_BOT_TOKEN=
REDIS_URL="redis://localhost:6379"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Set up the database

```bash
createdb -h localhost -U $PGUSER ai_communication_hub
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Start the dev server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Database Schema

Eight models with the following relationships:

```
User
 +-- ConnectedAccount (1:many)
 |    +-- Message (1:many)
 |    +-- WebhookEvent (1:many)
 +-- Message (1:many)
 |    +-- Task (1:many)
 |    +-- SuggestedReply (1:many)
 +-- Task (1:many)
 +-- SuggestedReply (1:many)

SyncLog (standalone, indexed by accountId)
Analytics (per-user, per-day aggregates)
```

Key constraints:
- `ConnectedAccount`: unique on `(userId, platform, accountEmail)`
- `Message`: unique on `(accountId, platformMessageId)`, indexed on `userId`, `accountId`, `receivedAt`
- `Analytics`: unique on `(userId, date)`

## API Usage

All endpoints except `/api/auth/register` and `/api/auth/login` require a JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### Register and authenticate

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "securepassword", "name": "User"}'

# Login (returns JWT token)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "securepassword"}'
```

### Messages

```bash
# List messages (supports ?platform=gmail&read=false&priority=high&limit=20&offset=0)
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/messages

# Create a message
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"accountId": "...", "platform": "gmail", "platformMessageId": "msg-1", "sender": "alice@example.com", "body": "Hello", "receivedAt": "2026-02-12T10:00:00Z"}' \
  http://localhost:3000/api/messages
```

### Webhook sync

```bash
curl -X POST http://localhost:3000/api/webhooks/sync \
  -H "Content-Type: application/json" \
  -H "x-webhook-signature: <hmac-sha256-signature>" \
  -d '{
    "userId": "user-id",
    "platform": "gmail",
    "messages": [{
      "externalId": "msg-123",
      "subject": "Meeting Tomorrow",
      "content": "Details...",
      "senderName": "John",
      "senderEmail": "john@example.com",
      "receivedAt": "2026-02-12T10:30:00Z",
      "priority": "high"
    }]
  }'
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npx prisma studio` | Open Prisma Studio (database GUI) |
| `npx prisma migrate dev` | Run database migrations |
| `npx prisma generate` | Regenerate Prisma client |

## Deployment

### Vercel

```bash
npm i -g vercel
vercel
```

Set all environment variables from `.env.local` in the Vercel project settings. Use a managed PostgreSQL instance (e.g., Neon, Supabase, Railway) for production.

### Production checklist

- [ ] Set `JWT_SECRET` to a cryptographically random value (32+ characters)
- [ ] Use a managed PostgreSQL database
- [ ] Configure OAuth redirect URIs for the production domain
- [ ] Enable HTTPS
- [ ] Set up error tracking (e.g., Sentry)
- [ ] Implement rate limiting
- [ ] Configure CORS for allowed origins
- [ ] Set up database backups

## Security

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens with 7-day expiration
- Webhook signature verification (HMAC-SHA256)
- Input validation on all API endpoints
- SQL injection prevention via Prisma ORM
- `.env.local` excluded from version control

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit your changes: `git commit -m 'Add feature'`
3. Push: `git push origin feature/your-feature`
4. Open a pull request

## License

MIT

## Contact

Ahmad Bukhari - ahmadbukhari4245@gmail.com
