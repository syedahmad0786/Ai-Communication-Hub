# AI Communication Hub - Development Guide

Complete guide for developing and extending the AI Communication Hub.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Project Structure](#project-structure)
3. [Development Workflow](#development-workflow)
4. [Database Development](#database-development)
5. [API Development](#api-development)
6. [Frontend Development](#frontend-development)
7. [Testing](#testing)
8. [Debugging](#debugging)
9. [Code Standards](#code-standards)
10. [Common Tasks](#common-tasks)

---

## Getting Started

### Prerequisites

- Node.js 18+ (check with `node --version`)
- npm or bun (check with `npm --version`)
- PostgreSQL 12+ (running on localhost:5432)
- Git

### Initial Setup

```bash
# Clone repository
git clone https://github.com/yourusername/ai-communication-hub.git
cd ai-communication-hub

# Install dependencies
npm install
# or
bun install

# Create .env.local from template
cp .env.example .env.local

# Fill in environment variables
nano .env.local

# Create database
createdb -h localhost -U $PGUSER ai_communication_hub

# Run migrations
npx prisma migrate dev --name init

# Start development server
npm run dev
```

Server will start at `http://localhost:3000`

---

## Project Structure

```
ai-communication-hub/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   │   ├── register/route.ts
│   │   │   └── login/route.ts
│   │   ├── messages/             # Message management
│   │   │   ├── route.ts          # GET/POST messages
│   │   │   └── [id]/             # Message details
│   │   │       ├── route.ts      # GET/PATCH/DELETE
│   │   │       └── replies/      # Suggested replies
│   │   ├── tasks/                # Task management
│   │   ├── accounts/             # Connected accounts
│   │   ├── user/                 # User profile
│   │   ├── analytics/            # Analytics data
│   │   └── webhooks/             # Webhook endpoints
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
│
├── components/                   # React components
│   ├── ui/                       # shadcn/ui components (auto-generated)
│   ├── layout/                   # Layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── sections/                 # Page sections
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   └── ...
│   └── shared/                   # Shared components
│       ├── LoadingSpinner.tsx
│       └── ErrorBoundary.tsx
│
├── lib/                          # Utilities and helpers
│   ├── db.ts                     # Prisma client singleton
│   ├── auth.ts                   # Authentication utilities
│   ├── types.ts                  # TypeScript types
│   └── utils.ts                  # Helper functions
│
├── prisma/                       # Database
│   ├── schema.prisma             # Database schema
│   └── migrations/               # Database migrations
│
├── public/                       # Static assets
│   ├── images/
│   └── ...
│
├── .env.example                  # Environment variables template
├── .env.local                    # Local environment variables (git ignored)
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
├── README.md                     # Project overview
├── API_DOCUMENTATION.md          # API reference
├── DEPLOYMENT.md                 # Deployment guide
└── DEVELOPMENT.md                # This file
```

---

## Development Workflow

### 1. Start Development Server

```bash
npm run dev
# or
bun dev
```

Server runs at `http://localhost:3000` with hot reload enabled.

### 2. Create Feature Branch

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes
# Commit regularly
git commit -m "Add feature description"

# Push to remote
git push origin feature/your-feature-name
```

### 3. Development Cycle

1. **Plan**: Think through the feature/change
2. **Code**: Write code with proper comments
3. **Test**: Test locally before committing
4. **Commit**: Commit with clear messages
5. **Review**: Self-review code quality
6. **Push**: Push to remote branch

### 4. Pull Request Process

1. Push feature branch to GitHub
2. Create Pull Request with description
3. Self-review code
4. Request review from team members
5. Address feedback
6. Merge to main branch

---

## Database Development

### Prisma Basics

**Prisma** is the ORM used for database operations.

### Creating Models

Edit `prisma/schema.prisma`:

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  messages  Message[]
  tasks     Task[]
}

model Message {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  content   String
  createdAt DateTime @default(now())
  
  // Indexes for performance
  @@index([userId])
}
```

### Creating Migrations

```bash
# Create migration after schema changes
npx prisma migrate dev --name add_new_field

# This will:
# 1. Create migration file
# 2. Apply migration to database
# 3. Generate Prisma Client
```

### Viewing Database

```bash
# Open Prisma Studio (visual database editor)
npx prisma studio

# Opens at http://localhost:5555
```

### Resetting Database (Development Only)

```bash
# WARNING: Deletes all data
npx prisma migrate reset

# This will:
# 1. Drop database
# 2. Create new database
# 3. Run all migrations
# 4. Seed database (if seed.ts exists)
```

### Database Queries

**Using Prisma Client**:

```typescript
import { prisma } from '@/lib/db'

// Create
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    name: 'John Doe',
  },
})

// Read
const user = await prisma.user.findUnique({
  where: { id: 'user-123' },
})

// Update
const user = await prisma.user.update({
  where: { id: 'user-123' },
  data: { name: 'Jane Doe' },
})

// Delete
await prisma.user.delete({
  where: { id: 'user-123' },
})

// List with filtering
const users = await prisma.user.findMany({
  where: {
    email: { contains: '@example.com' },
  },
  take: 10,
  skip: 0,
})
```

### Performance Optimization

**Add Indexes**:
```prisma
model Message {
  id     String @id @default(cuid())
  userId String
  
  // Index for faster queries
  @@index([userId])
  @@index([createdAt])
}
```

**Use Select to Limit Fields**:
```typescript
// Only fetch needed fields
const messages = await prisma.message.findMany({
  select: {
    id: true,
    content: true,
    createdAt: true,
    user: {
      select: {
        name: true,
        email: true,
      },
    },
  },
})
```

**Use Pagination**:
```typescript
// Fetch in batches
const messages = await prisma.message.findMany({
  take: 50,      // Limit results
  skip: 0,       // Offset
  orderBy: {
    createdAt: 'desc',
  },
})
```

---

## API Development

### Creating API Routes

**File Structure**:
```
app/api/
  messages/
    route.ts          # GET /api/messages, POST /api/messages
    [id]/
      route.ts        # GET /api/messages/[id], PATCH, DELETE
      replies/
        route.ts      # GET /api/messages/[id]/replies
```

### Basic API Route

```typescript
// app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { prisma } from '@/lib/db'

/**
 * GET /api/messages
 * Fetch all messages for authenticated user
 * Query params: limit, offset, platform, status
 */
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const user = await verifyAuth(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const platform = searchParams.get('platform')

    // Build where clause
    const where: any = { userId: user.id }
    if (platform) where.platform = platform

    // Fetch messages
    const messages = await prisma.message.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { receivedAt: 'desc' },
    })

    // Get total count
    const total = await prisma.message.count({ where })

    return NextResponse.json({
      messages,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    })
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/messages
 * Create a new message
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = await verifyAuth(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { platform, subject, content, senderName, senderEmail, priority } = body

    // Validate required fields
    if (!platform || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        userId: user.id,
        platform,
        subject: subject || '',
        content,
        senderName: senderName || '',
        senderEmail: senderEmail || '',
        priority: priority || 'medium',
      },
    })

    return NextResponse.json(
      { message: 'Message created successfully', data: message },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating message:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
```

### Error Handling

**Consistent Error Responses**:

```typescript
// lib/errors.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message)
  }
}

// Usage in API route
try {
  // ... code
} catch (error) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode }
    )
  }
  
  console.error('Unexpected error:', error)
  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
}
```

### Input Validation

**Using Zod**:

```typescript
import { z } from 'zod'

const createMessageSchema = z.object({
  platform: z.enum(['gmail', 'outlook', 'slack', 'whatsapp', 'teams', 'telegram']),
  subject: z.string().optional(),
  content: z.string().min(1),
  senderName: z.string().optional(),
  senderEmail: z.string().email().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
})

// Validate in API route
const validatedData = createMessageSchema.parse(body)
```

---

## Frontend Development

### Component Structure

**Keep components small and focused**:

```typescript
// components/sections/MessageCard.tsx
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Message } from '@/lib/types'

interface MessageCardProps {
  message: Message
  onSelect?: (id: string) => void
}

/**
 * MessageCard displays a single message with summary and metadata
 * Used in message list views
 */
export function MessageCard({ message, onSelect }: MessageCardProps) {
  return (
    <Card
      className="p-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => onSelect?.(message.id)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{message.subject}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {message.senderName} ({message.senderEmail})
          </p>
          {message.aiSummary && (
            <p className="text-sm mt-2 text-foreground">
              {message.aiSummary}
            </p>
          )}
        </div>
        <Badge variant={message.priority === 'high' ? 'destructive' : 'secondary'}>
          {message.priority}
        </Badge>
      </div>
    </Card>
  )
}
```

### Using Hooks

**Custom Hooks for Data Fetching**:

```typescript
// lib/hooks/useMessages.ts
import { useEffect, useState } from 'react'
import type { Message } from '@/lib/types'

export function useMessages(limit = 50) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchMessages() {
      try {
        const response = await fetch(`/api/messages?limit=${limit}`)
        if (!response.ok) throw new Error('Failed to fetch messages')
        const data = await response.json()
        setMessages(data.messages)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [limit])

  return { messages, loading, error }
}

// Usage in component
function MessageList() {
  const { messages, loading, error } = useMessages()

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <MessageCard key={msg.id} message={msg} />
      ))}
    </div>
  )
}
```

### Form Handling

**Using React Hook Form + Zod**:

```typescript
// components/forms/CreateMessageForm.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

const formSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  content: z.string().min(1, 'Content is required'),
  senderEmail: z.string().email('Invalid email'),
})

type FormData = z.infer<typeof formSchema>

export function CreateMessageForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  })

  async function onSubmit(data: FormData) {
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to create message')

      // Success handling
      form.reset()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        placeholder="Subject"
        {...form.register('subject')}
      />
      <Textarea
        placeholder="Content"
        {...form.register('content')}
      />
      <Input
        type="email"
        placeholder="Sender Email"
        {...form.register('senderEmail')}
      />
      <Button type="submit">Create Message</Button>
    </form>
  )
}
```

---

## Testing

### Unit Tests

**Using Jest**:

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

**Example Test**:

```typescript
// lib/__tests__/auth.test.ts
import { verifyAuth } from '@/lib/auth'

describe('verifyAuth', () => {
  it('should return user if token is valid', async () => {
    // Test implementation
  })

  it('should return null if token is invalid', async () => {
    // Test implementation
  })
})
```

### API Tests

**Using Supertest**:

```bash
npm install --save-dev supertest
```

**Example Test**:

```typescript
// app/api/__tests__/messages.test.ts
import { POST } from '@/app/api/messages/route'

describe('POST /api/messages', () => {
  it('should create a message', async () => {
    // Test implementation
  })

  it('should return 401 if not authenticated', async () => {
    // Test implementation
  })
})
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- auth.test.ts

# Generate coverage report
npm test -- --coverage
```

---

## Debugging

### Browser DevTools

1. Open browser DevTools (F12)
2. Go to Console tab
3. Check for errors and warnings
4. Use Network tab to inspect API calls

### VS Code Debugging

**Create `.vscode/launch.json`**:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

Then press F5 to start debugging.

### Logging

**Add console logs strategically**:

```typescript
// lib/logger.ts
export function log(level: 'info' | 'warn' | 'error', message: string, data?: any) {
  const timestamp = new Date().toISOString()
  console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, data || '')
}

// Usage
log('info', 'User logged in', { userId: '123' })
log('error', 'Database error', { error: err.message })
```

### Prisma Debugging

```typescript
// Enable Prisma logging
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
})
```

---

## Code Standards

### TypeScript

**Always use proper types**:

```typescript
// ✅ Good
interface User {
  id: string
  email: string
  name: string
}

function getUser(id: string): Promise<User | null> {
  // ...
}

// ❌ Bad
function getUser(id: any): any {
  // ...
}
```

### Naming Conventions

- **Files**: kebab-case (`message-card.tsx`)
- **Components**: PascalCase (`MessageCard`)
- **Functions**: camelCase (`fetchMessages`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRIES`)
- **Types**: PascalCase (`Message`, `User`)

### Comments

**Write meaningful comments**:

```typescript
// ✅ Good - explains WHY
// Retry logic: attempt up to 3 times for network reliability
// This handles transient network issues common in production
for (let attempt = 1; attempt <= 3; attempt++) {
  // ...
}

// ❌ Bad - just repeats code
// Loop 3 times
for (let i = 0; i < 3; i++) {
  // ...
}
```

### Code Organization

**Group related code**:

```typescript
// ✅ Good - organized by concern
// 1. Imports
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

// 2. Types
interface MessageQuery {
  limit: number
  offset: number
}

// 3. Helper functions
function buildWhereClause(query: MessageQuery) {
  // ...
}

// 4. Main function
export async function GET(request: NextRequest) {
  // ...
}
```

---

## Common Tasks

### Adding a New API Endpoint

1. **Create route file**:
   ```bash
   mkdir -p app/api/new-feature
   touch app/api/new-feature/route.ts
   ```

2. **Implement endpoint**:
   ```typescript
   // app/api/new-feature/route.ts
   import { NextRequest, NextResponse } from 'next/server'
   import { verifyAuth } from '@/lib/auth'

   export async function GET(request: NextRequest) {
     const user = await verifyAuth(request)
     if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

     // Implementation
   }
   ```

3. **Test endpoint**:
   ```bash
   curl -H "Authorization: Bearer <token>" http://localhost:3000/api/new-feature
   ```

### Adding a New Database Model

1. **Update schema**:
   ```prisma
   // prisma/schema.prisma
   model NewModel {
     id    String @id @default(cuid())
     // fields
   }
   ```

2. **Create migration**:
   ```bash
   npx prisma migrate dev --name add_new_model
   ```

3. **Use in code**:
   ```typescript
   const item = await prisma.newModel.create({ data: {...} })
   ```

### Adding a New Component

1. **Create component file**:
   ```bash
   touch components/sections/NewSection.tsx
   ```

2. **Implement component**:
   ```typescript
   // components/sections/NewSection.tsx
   export function NewSection() {
     return <div>New Section</div>
   }
   ```

3. **Use in page**:
   ```typescript
   import { NewSection } from '@/components/sections/NewSection'

   export default function Page() {
     return <NewSection />
   }
   ```

### Updating Dependencies

```bash
# Check for outdated packages
npm outdated

# Update all packages
npm update

# Update specific package
npm install package-name@latest

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

### Environment Variables

**Add new variable**:

1. Add to `.env.example`:
   ```
   NEW_VAR="placeholder"
   ```

2. Add to `.env.local`:
   ```
   NEW_VAR="actual-value"
   ```

3. Use in code:
   ```typescript
   const value = process.env.NEW_VAR
   ```

---

## Performance Tips

### Database

- Use indexes for frequently queried fields
- Use pagination for large datasets
- Select only needed fields
- Use database transactions for multi-step operations

### Frontend

- Use Next.js Image component for images
- Implement lazy loading for components
- Use React.memo for expensive components
- Implement pagination for lists

### API

- Cache responses when appropriate
- Use compression (gzip)
- Implement rate limiting
- Use CDN for static assets

---

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/docs)

---

## Support

For development questions:
- Check documentation first
- Search GitHub issues
- Ask in team chat
- Contact: ahmadbukhari4245@gmail.com
