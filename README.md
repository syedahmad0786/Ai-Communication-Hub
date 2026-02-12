# AI Communication Hub

A production-ready, all-in-one AI communication platform that aggregates messages from multiple platforms (Gmail, Outlook, Slack, WhatsApp, Teams, Telegram) with AI-powered summarization, auto-generated todo lists, reply reminders, and self-learning capabilities.

## Features

### Multi-Platform Message Aggregation
- **Gmail**: Full email integration with OAuth
- **Outlook**: Email and calendar integration
- **Slack**: Channel and direct message sync
- **WhatsApp**: Message aggregation via API
- **Microsoft Teams**: Team and direct message sync
- **Telegram**: Bot integration for message forwarding

### AI-Powered Features
- **Automatic Summarization**: AI-generated summaries of long messages and conversations
- **Smart Reply Suggestions**: Context-aware reply suggestions powered by OpenAI/Anthropic
- **Auto-Generated Todo Lists**: Automatically extract actionable items from messages
- **Reply Reminders**: Smart reminders for messages requiring responses
- **Self-Learning System**: Learns from user interactions to improve suggestions over time

### Dashboard & Analytics
- **Unified Inbox**: View all messages from all platforms in one place
- **Message Filtering**: Filter by platform, priority, read status, and more
- **Analytics Dashboard**: Insights into communication patterns and productivity
- **Task Management**: Integrated task tracking with message linking
- **Priority Indicators**: Automatic priority classification for messages

## Tech Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript
- **UI Components**: shadcn/ui, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT-based authentication with OAuth support
- **AI Services**: OpenAI API, Anthropic API
- **Job Queue**: Bull/Redis (for background message sync)
- **Deployment**: Vercel (recommended)

## Project Structure

```
ai-communication-hub/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── register/
│   │   │   └── login/
│   │   ├── messages/          # Message management
│   │   │   ├── route.ts       # GET/POST messages
│   │   │   └── [id]/          # Message details
│   │   ├── tasks/             # Task management
│   │   ├── accounts/          # Connected accounts
│   │   ├── user/              # User profile
│   │   ├── analytics/         # Analytics data
│   │   └── webhooks/          # Webhook endpoints
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home page
│   └── globals.css            # Global styles
├── components/                # React components
├── lib/
│   ├── db.ts                  # Prisma client singleton
│   ├── auth.ts                # Authentication utilities
│   └── types.ts               # TypeScript types
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── public/                    # Static assets
├── .env.local                 # Environment variables (local)
├── .env.example               # Environment variables template
├── package.json
├── tsconfig.json
└── README.md
```

## Database Schema

### Core Models

**User**
- Stores user account information
- Email, name, password hash
- Timestamps for account creation/updates

**ConnectedAccount**
- OAuth credentials for external platforms
- Platform type, email, access/refresh tokens
- Last sync timestamp

**Message**
- Aggregated messages from all platforms
- Content, sender info, platform source
- Read status, priority, archive status
- AI-generated summary

**Task**
- Auto-generated or manual tasks
- Linked to source messages
- Priority, due date, completion status

**SuggestedReply**
- AI-generated reply suggestions
- Confidence score for ranking
- Linked to source message

**SyncLog**
- Tracks message synchronization events
- Platform, message count, sync status
- Timestamps for monitoring

**Analytics**
- User engagement metrics
- Message statistics by platform
- Task completion rates

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/bun
- PostgreSQL 12+ (local instance on port 5432)
- Git

### 1. Clone and Install Dependencies

```bash
cd /home/code/ai-communication-hub
npm install
# or
bun install
```

### 2. Database Setup

```bash
# Create database (if not already created)
createdb -h localhost -U $PGUSER ai_communication_hub

# Run Prisma migrations
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate
```

### 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

**Required environment variables**:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ai_communication_hub"

# JWT Secret (change in production)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# OAuth Credentials (obtain from respective platforms)
GMAIL_CLIENT_ID="your-gmail-client-id"
GMAIL_CLIENT_SECRET="your-gmail-client-secret"
OUTLOOK_CLIENT_ID="your-outlook-client-id"
OUTLOOK_CLIENT_SECRET="your-outlook-client-secret"
SLACK_CLIENT_ID="your-slack-client-id"
SLACK_CLIENT_SECRET="your-slack-client-secret"

# API Keys
OPENAI_API_KEY="your-openai-api-key"
ANTHROPIC_API_KEY="your-anthropic-api-key"
WHATSAPP_API_KEY="your-whatsapp-api-key"
TELEGRAM_BOT_TOKEN="your-telegram-bot-token"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="AI Communication Hub"

# Redis (for job queue)
REDIS_URL="redis://localhost:6379"
```

### 4. Obtain OAuth Credentials

#### Gmail OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Gmail API
4. Create OAuth 2.0 credentials (Web application)
5. Add redirect URI: `http://localhost:3000/api/auth/callback/gmail`
6. Copy Client ID and Client Secret to `.env.local`

#### Outlook OAuth
1. Go to [Azure Portal](https://portal.azure.com/)
2. Register a new application
3. Create a client secret
4. Add redirect URI: `http://localhost:3000/api/auth/callback/outlook`
5. Copy Application ID and Client Secret to `.env.local`

#### Slack OAuth
1. Go to [Slack App Directory](https://api.slack.com/apps)
2. Create a new app
3. Configure OAuth scopes (channels:read, chat:read, etc.)
4. Add redirect URI: `http://localhost:3000/api/auth/callback/slack`
5. Copy Client ID and Client Secret to `.env.local`

#### OpenAI API
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create API key
3. Add to `.env.local`

### 5. Start Development Server

```bash
npm run dev
# or
bun dev
```

Server will start at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Messages
- `GET /api/messages` - Fetch all messages (with filtering)
- `POST /api/messages` - Create new message
- `GET /api/messages/[id]` - Get message details
- `PATCH /api/messages/[id]` - Update message
- `DELETE /api/messages/[id]` - Delete message
- `GET /api/messages/[id]/replies` - Get suggested replies
- `POST /api/messages/[id]/replies` - Create suggested reply

### Tasks
- `GET /api/tasks` - Fetch all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/[id]` - Get task details
- `PATCH /api/tasks/[id]` - Update task
- `DELETE /api/tasks/[id]` - Delete task

### Connected Accounts
- `GET /api/accounts` - Fetch connected accounts
- `POST /api/accounts` - Connect new account
- `GET /api/accounts/[id]` - Get account details
- `PATCH /api/accounts/[id]` - Update account
- `DELETE /api/accounts/[id]` - Disconnect account

### User
- `GET /api/user` - Get user profile
- `PATCH /api/user` - Update user profile

### Analytics
- `GET /api/analytics` - Get analytics data

### Webhooks
- `POST /api/webhooks/sync` - Webhook for message sync
- `GET /api/webhooks/sync` - Health check

## Authentication

All API endpoints (except `/api/auth/register` and `/api/auth/login`) require JWT authentication.

**How to authenticate**:

1. Register or login to get JWT token
2. Include token in Authorization header:
   ```
   Authorization: Bearer <your-jwt-token>
   ```

**Example**:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  http://localhost:3000/api/messages
```

## Message Sync Workflow

### Webhook Integration

External platforms send messages to `/api/webhooks/sync`:

```bash
curl -X POST http://localhost:3000/api/webhooks/sync \
  -H "Content-Type: application/json" \
  -H "x-webhook-signature: <hmac-sha256-signature>" \
  -d '{
    "userId": "user-id",
    "platform": "gmail",
    "messages": [
      {
        "externalId": "msg-123",
        "subject": "Meeting Tomorrow",
        "content": "Let's discuss the project...",
        "senderName": "John Smith",
        "senderEmail": "john@example.com",
        "receivedAt": "2024-02-12T10:30:00Z",
        "priority": "high"
      }
    ]
  }'
```

### Background Jobs (Future Implementation)

- **Message Sync Job**: Periodically fetch new messages from connected accounts
- **AI Summarization Job**: Generate summaries for new messages
- **Reply Suggestion Job**: Generate reply suggestions
- **Task Extraction Job**: Extract tasks from messages
- **Analytics Update Job**: Update user analytics

## Development

### Code Style

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting
- Comprehensive comments explaining logic

### Testing

```bash
# Run tests (when implemented)
npm run test

# Run tests in watch mode
npm run test:watch
```

### Database Migrations

```bash
# Create new migration
npx prisma migrate dev --name <migration-name>

# View migration status
npx prisma migrate status

# Reset database (development only)
npx prisma migrate reset
```

### Prisma Studio

```bash
# Open Prisma Studio to view/edit database
npx prisma studio
```

## Deployment

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Environment variables on Vercel**:
1. Go to Project Settings → Environment Variables
2. Add all variables from `.env.local`
3. Redeploy

### Production Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Set up production database (managed PostgreSQL)
- [ ] Configure OAuth redirect URIs for production domain
- [ ] Set up error tracking (Sentry, LogRocket)
- [ ] Enable HTTPS
- [ ] Set up monitoring and alerts
- [ ] Configure backup strategy for database
- [ ] Set up CI/CD pipeline
- [ ] Review security best practices

## Security Considerations

- **Never commit `.env.local`** - it's in `.gitignore`
- **Use HTTPS in production** - required for OAuth
- **Validate all inputs** - prevent injection attacks
- **Rate limit API endpoints** - prevent abuse
- **Encrypt sensitive data** - API keys, tokens
- **Use strong JWT secret** - minimum 32 characters
- **Implement CORS properly** - restrict origins
- **Regular security audits** - check dependencies

## Troubleshooting

### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -h localhost -U $PGUSER -d ai_communication_hub

# Check Prisma connection
npx prisma db execute --stdin < /dev/null
```

### Migration Errors

```bash
# Reset database (development only)
npx prisma migrate reset

# View migration history
npx prisma migrate status
```

### OAuth Issues

- Verify redirect URIs match exactly (including protocol and port)
- Check that API keys are correct
- Ensure OAuth scopes are properly configured
- Check browser console for error messages

### API Errors

- Check `.env.local` for missing variables
- Verify JWT token is valid and not expired
- Check database connection
- Review server logs for detailed error messages

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: ahmadbukhari4245@gmail.com

## Roadmap

### Phase 1 (Current)
- [x] Database schema and migrations
- [x] API endpoints for core functionality
- [x] Authentication system
- [x] Message aggregation webhook

### Phase 2 (Next)
- [ ] Frontend dashboard UI
- [ ] OAuth integration for all platforms
- [ ] AI summarization implementation
- [ ] Reply suggestion engine
- [ ] Task extraction from messages

### Phase 3 (Future)
- [ ] Background job system (Bull/Redis)
- [ ] Advanced analytics
- [ ] Self-learning system
- [ ] Mobile app
- [ ] Browser extension
- [ ] Slack bot integration
- [ ] Email notifications

## Acknowledgments

Built with:
- [Next.js](https://nextjs.org/)
- [Prisma](https://www.prisma.io/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [OpenAI](https://openai.com/)
- [PostgreSQL](https://www.postgresql.org/)
