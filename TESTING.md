# AI Communication Hub - Testing & QA Guide

Comprehensive guide for testing the AI Communication Hub application.

## Table of Contents

1. [Testing Strategy](#testing-strategy)
2. [Unit Testing](#unit-testing)
3. [Integration Testing](#integration-testing)
4. [API Testing](#api-testing)
5. [Frontend Testing](#frontend-testing)
6. [Performance Testing](#performance-testing)
7. [Security Testing](#security-testing)
8. [QA Checklist](#qa-checklist)

---

## Testing Strategy

### Testing Pyramid

```
        /\
       /  \  E2E Tests (10%)
      /____\
     /      \
    /        \ Integration Tests (30%)
   /          \
  /____________\
 /              \
/                \ Unit Tests (60%)
/__________________\
```

### Test Coverage Goals

- **Unit Tests**: 80%+ coverage
- **Integration Tests**: 70%+ coverage
- **E2E Tests**: Critical user flows
- **Overall**: 75%+ code coverage

### Testing Tools

- **Unit Testing**: Jest
- **Integration Testing**: Jest + Supertest
- **E2E Testing**: Playwright
- **API Testing**: Postman/Insomnia
- **Performance**: Lighthouse, k6
- **Security**: OWASP ZAP, npm audit

---

## Unit Testing

### Setup

```bash
# Install Jest
npm install --save-dev jest @types/jest ts-jest

# Create jest.config.js
cat > jest.config.js << 'JEST'
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}
JEST

# Add test script to package.json
npm set-script test "jest"
npm set-script test:watch "jest --watch"
npm set-script test:coverage "jest --coverage"
```

### Example Unit Tests

#### Testing Utilities

```typescript
// lib/__tests__/auth.test.ts
import { hashPassword, verifyPassword } from '@/lib/auth'

describe('Password Hashing', () => {
  it('should hash password correctly', async () => {
    const password = 'test-password-123'
    const hash = await hashPassword(password)
    
    expect(hash).not.toBe(password)
    expect(hash.length).toBeGreaterThan(0)
  })

  it('should verify correct password', async () => {
    const password = 'test-password-123'
    const hash = await hashPassword(password)
    const isValid = await verifyPassword(password, hash)
    
    expect(isValid).toBe(true)
  })

  it('should reject incorrect password', async () => {
    const password = 'test-password-123'
    const hash = await hashPassword(password)
    const isValid = await verifyPassword('wrong-password', hash)
    
    expect(isValid).toBe(false)
  })
})
```

#### Testing API Routes

```typescript
// app/api/__tests__/messages.test.ts
import { GET, POST } from '@/app/api/messages/route'
import { NextRequest } from 'next/server'

describe('Messages API', () => {
  it('should return 401 without token', async () => {
    const request = new NextRequest('http://localhost:3000/api/messages')
    const response = await GET(request)
    
    expect(response.status).toBe(401)
  })

  it('should return messages with valid token', async () => {
    const request = new NextRequest('http://localhost:3000/api/messages', {
      headers: {
        Authorization: 'Bearer valid-token',
      },
    })
    
    const response = await GET(request)
    expect(response.status).toBe(200)
  })

  it('should create message with valid data', async () => {
    const request = new NextRequest('http://localhost:3000/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer valid-token',
      },
      body: JSON.stringify({
        platform: 'gmail',
        subject: 'Test',
        content: 'Test message',
        senderName: 'John',
        senderEmail: 'john@example.com',
      }),
    })
    
    const response = await POST(request)
    expect(response.status).toBe(201)
  })
})
```

#### Testing Database Operations

```typescript
// lib/__tests__/db.test.ts
import { prisma } from '@/lib/db'

describe('Database Operations', () => {
  beforeEach(async () => {
    // Clean up test data
    await prisma.message.deleteMany({})
    await prisma.user.deleteMany({})
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('should create user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'hashed-password',
      },
    })

    expect(user.email).toBe('test@example.com')
    expect(user.id).toBeDefined()
  })

  it('should create message for user', async () => {
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: 'hashed-password',
      },
    })

    const message = await prisma.message.create({
      data: {
        userId: user.id,
        platform: 'gmail',
        subject: 'Test',
        content: 'Test message',
        senderName: 'John',
        senderEmail: 'john@example.com',
      },
    })

    expect(message.userId).toBe(user.id)
    expect(message.platform).toBe('gmail')
  })
})
```

### Running Unit Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test -- auth.test.ts

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

---

## Integration Testing

### Setup

```bash
# Install Supertest for API testing
npm install --save-dev supertest @types/supertest
```

### Example Integration Tests

#### Testing Authentication Flow

```typescript
// app/api/__tests__/auth.integration.test.ts
import request from 'supertest'
import { prisma } from '@/lib/db'

const API_URL = 'http://localhost:3000'

describe('Authentication Flow', () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({})
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('should complete registration and login flow', async () => {
    // Register
    const registerRes = await request(API_URL)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      })

    expect(registerRes.status).toBe(201)
    expect(registerRes.body.token).toBeDefined()

    // Login
    const loginRes = await request(API_URL)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      })

    expect(loginRes.status).toBe(200)
    expect(loginRes.body.token).toBeDefined()
  })

  it('should reject invalid credentials', async () => {
    await request(API_URL)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      })

    const loginRes = await request(API_URL)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'wrong-password',
      })

    expect(loginRes.status).toBe(401)
  })
})
```

#### Testing Message Management

```typescript
// app/api/__tests__/messages.integration.test.ts
import request from 'supertest'
import { prisma } from '@/lib/db'

const API_URL = 'http://localhost:3000'

describe('Message Management', () => {
  let token: string
  let userId: string

  beforeAll(async () => {
    // Create test user
    const registerRes = await request(API_URL)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      })

    token = registerRes.body.token
    userId = registerRes.body.userId
  })

  beforeEach(async () => {
    await prisma.message.deleteMany({ where: { userId } })
  })

  afterAll(async () => {
    await prisma.user.deleteMany({})
    await prisma.$disconnect()
  })

  it('should create message', async () => {
    const res = await request(API_URL)
      .post('/api/messages')
      .set('Authorization', `Bearer ${token}`)
      .send({
        platform: 'gmail',
        subject: 'Test Message',
        content: 'This is a test message',
        senderName: 'John Doe',
        senderEmail: 'john@example.com',
        priority: 'high',
      })

    expect(res.status).toBe(201)
    expect(res.body.id).toBeDefined()
    expect(res.body.subject).toBe('Test Message')
  })

  it('should fetch messages', async () => {
    // Create test message
    await request(API_URL)
      .post('/api/messages')
      .set('Authorization', `Bearer ${token}`)
      .send({
        platform: 'gmail',
        subject: 'Test Message',
        content: 'This is a test message',
        senderName: 'John Doe',
        senderEmail: 'john@example.com',
      })

    const res = await request(API_URL)
      .get('/api/messages')
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThan(0)
  })

  it('should update message', async () => {
    // Create message
    const createRes = await request(API_URL)
      .post('/api/messages')
      .set('Authorization', `Bearer ${token}`)
      .send({
        platform: 'gmail',
        subject: 'Test Message',
        content: 'This is a test message',
        senderName: 'John Doe',
        senderEmail: 'john@example.com',
      })

    const messageId = createRes.body.id

    // Update message
    const updateRes = await request(API_URL)
      .patch(`/api/messages/${messageId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        isRead: true,
        priority: 'low',
      })

    expect(updateRes.status).toBe(200)
    expect(updateRes.body.isRead).toBe(true)
    expect(updateRes.body.priority).toBe('low')
  })

  it('should delete message', async () => {
    // Create message
    const createRes = await request(API_URL)
      .post('/api/messages')
      .set('Authorization', `Bearer ${token}`)
      .send({
        platform: 'gmail',
        subject: 'Test Message',
        content: 'This is a test message',
        senderName: 'John Doe',
        senderEmail: 'john@example.com',
      })

    const messageId = createRes.body.id

    // Delete message
    const deleteRes = await request(API_URL)
      .delete(`/api/messages/${messageId}`)
      .set('Authorization', `Bearer ${token}`)

    expect(deleteRes.status).toBe(200)

    // Verify deletion
    const getRes = await request(API_URL)
      .get(`/api/messages/${messageId}`)
      .set('Authorization', `Bearer ${token}`)

    expect(getRes.status).toBe(404)
  })
})
```

---

## API Testing

### Using Postman/Insomnia

#### Test Collection

```json
{
  "info": {
    "name": "AI Communication Hub API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\"email\":\"test@example.com\",\"password\":\"password123\",\"name\":\"Test User\"}"
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
            }
          }
        }
      ]
    },
    {
      "name": "Messages",
      "item": [
        {
          "name": "Get Messages",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/api/messages",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ]
          }
        },
        {
          "name": "Create Message",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/api/messages",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\"platform\":\"gmail\",\"subject\":\"Test\",\"content\":\"Test message\",\"senderName\":\"John\",\"senderEmail\":\"john@example.com\"}"
            }
          }
        }
      ]
    }
  ]
}
```

### Manual API Testing

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'

# Get Messages (replace TOKEN with actual token)
curl -X GET http://localhost:3000/api/messages \
  -H "Authorization: Bearer TOKEN"

# Create Message
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "platform": "gmail",
    "subject": "Test Message",
    "content": "This is a test message",
    "senderName": "John Doe",
    "senderEmail": "john@example.com",
    "priority": "high"
  }'
```

---

## Frontend Testing

### Component Testing with Jest

```typescript
// components/__tests__/MessageCard.test.tsx
import { render, screen } from '@testing-library/react'
import { MessageCard } from '@/components/messages/MessageCard'

describe('MessageCard', () => {
  const mockMessage = {
    id: '1',
    subject: 'Test Message',
    content: 'This is a test message',
    senderName: 'John Doe',
    senderEmail: 'john@example.com',
    platform: 'gmail',
    priority: 'high',
    isRead: false,
    receivedAt: new Date().toISOString(),
  }

  it('should render message card', () => {
    render(<MessageCard message={mockMessage} />)
    
    expect(screen.getByText('Test Message')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('should display priority badge', () => {
    render(<MessageCard message={mockMessage} />)
    
    expect(screen.getByText('High')).toBeInTheDocument()
  })

  it('should mark as read when clicked', () => {
    const onMarkRead = jest.fn()
    render(<MessageCard message={mockMessage} onMarkRead={onMarkRead} />)
    
    const readButton = screen.getByRole('button', { name: /mark as read/i })
    readButton.click()
    
    expect(onMarkRead).toHaveBeenCalled()
  })
})
```

### E2E Testing with Playwright

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should register and login', async ({ page }) => {
    // Navigate to register page
    await page.goto('http://localhost:3000/auth/register')

    // Fill registration form
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.fill('input[name="name"]', 'Test User')

    // Submit form
    await page.click('button[type="submit"]')

    // Wait for redirect to dashboard
    await page.waitForURL('http://localhost:3000/dashboard')

    // Verify dashboard is loaded
    expect(await page.title()).toContain('Dashboard')
  })

  it('should show error on invalid credentials', async ({ page }) => {
    await page.goto('http://localhost:3000/auth/login')

    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'wrong-password')

    await page.click('button[type="submit"]')

    // Check for error message
    const errorMessage = await page.locator('.error-message')
    expect(errorMessage).toBeVisible()
  })
})
```

---

## Performance Testing

### Lighthouse Testing

```bash
# Install Lighthouse CLI
npm install --save-dev @lhci/cli@0.9.x @lhci/server@0.9.x

# Run Lighthouse
lhci autorun

# Check specific metrics
lhci collect --url=http://localhost:3000
```

### Load Testing with k6

```javascript
// k6/load-test.js
import http from 'k6/http'
import { check, sleep } from 'k6'

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m30s', target: 100 },
    { duration: '20s', target: 0 },
  ],
}

export default function () {
  // Test API endpoint
  let response = http.get('http://localhost:3000/api/messages', {
    headers: {
      Authorization: 'Bearer test-token',
    },
  })

  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  })

  sleep(1)
}
```

```bash
# Run load test
k6 run k6/load-test.js
```

---

## Security Testing

### OWASP ZAP Testing

```bash
# Install OWASP ZAP
# Download from: https://www.zaproxy.org/download/

# Run baseline scan
zaproxy -cmd -quickurl http://localhost:3000 -quickout report.html
```

### npm Audit

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Fix with force (may break compatibility)
npm audit fix --force
```

### Manual Security Testing

#### SQL Injection Testing

```bash
# Test with SQL injection payload
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{
    "platform": "gmail'\''OR'\''1'\''='\''1",
    "subject": "Test",
    "content": "Test",
    "senderName": "Test",
    "senderEmail": "test@example.com"
  }'

# Should be safely handled by Prisma
```

#### XSS Testing

```bash
# Test with XSS payload
curl -X POST http://localhost:3000/api/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token" \
  -d '{
    "platform": "gmail",
    "subject": "<script>alert(\"XSS\")</script>",
    "content": "Test",
    "senderName": "Test",
    "senderEmail": "test@example.com"
  }'

# Should be escaped when rendered
```

#### CSRF Testing

```bash
# Verify CSRF protection
# Check for SameSite cookie attribute
curl -i http://localhost:3000/api/auth/login

# Should see: Set-Cookie: ... SameSite=Strict
```

---

## QA Checklist

### Pre-Release QA

#### Functionality Testing

- [ ] User registration works
- [ ] User login works
- [ ] Password reset works (if implemented)
- [ ] Message creation works
- [ ] Message fetching works
- [ ] Message update works
- [ ] Message deletion works
- [ ] Task creation works
- [ ] Task completion works
- [ ] Task deletion works
- [ ] Analytics display correctly
- [ ] Search functionality works
- [ ] Filtering works
- [ ] Sorting works
- [ ] Pagination works

#### UI/UX Testing

- [ ] All pages load correctly
- [ ] All buttons are clickable
- [ ] All forms are functional
- [ ] All links work
- [ ] Navigation is intuitive
- [ ] Error messages are clear
- [ ] Success messages are displayed
- [ ] Loading states are shown
- [ ] Empty states are handled

#### Responsive Design

- [ ] Mobile (375px) - all elements visible
- [ ] Tablet (768px) - layout adjusts
- [ ] Desktop (1024px+) - full layout
- [ ] Touch targets are 44x44px minimum
- [ ] Text is readable on all sizes
- [ ] Images scale properly

#### Performance

- [ ] Page load time < 3 seconds
- [ ] API response time < 500ms
- [ ] No console errors
- [ ] No memory leaks
- [ ] Images are optimized
- [ ] CSS is minified
- [ ] JavaScript is minified

#### Security

- [ ] No sensitive data in logs
- [ ] No API keys exposed
- [ ] HTTPS is enforced
- [ ] CORS is configured correctly
- [ ] Rate limiting is working
- [ ] Input validation is working
- [ ] SQL injection is prevented
- [ ] XSS is prevented
- [ ] CSRF is prevented

#### Accessibility

- [ ] Keyboard navigation works
- [ ] Focus states are visible
- [ ] Color contrast is sufficient
- [ ] Alt text on images
- [ ] Form labels are present
- [ ] Error messages are clear
- [ ] Screen reader compatible

#### Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers

#### Database

- [ ] Data persists correctly
- [ ] No data loss on errors
- [ ] Migrations run successfully
- [ ] Backups work
- [ ] Data integrity is maintained

#### API Testing

- [ ] All endpoints return correct status codes
- [ ] All endpoints validate input
- [ ] All endpoints require authentication
- [ ] All endpoints handle errors
- [ ] All endpoints return correct data format
- [ ] Rate limiting works
- [ ] Pagination works

### Post-Release QA

- [ ] Monitor error logs
- [ ] Monitor performance metrics
- [ ] Monitor user feedback
- [ ] Monitor security alerts
- [ ] Fix critical bugs immediately
- [ ] Plan fixes for non-critical bugs
- [ ] Update documentation

---

## Continuous Integration

### GitHub Actions Example

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run unit tests
        run: npm test

      - name: Run integration tests
        run: npm run test:integration

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

      - name: Build
        run: npm run build
```

---

## Testing Best Practices

1. **Write tests early**: Test-driven development (TDD)
2. **Keep tests simple**: One assertion per test when possible
3. **Use descriptive names**: Test names should describe what they test
4. **Mock external dependencies**: Don't test third-party services
5. **Test edge cases**: Test boundary conditions and error cases
6. **Keep tests fast**: Slow tests discourage running them
7. **Isolate tests**: Tests should not depend on each other
8. **Use fixtures**: Reuse test data
9. **Test behavior, not implementation**: Focus on what, not how
10. **Maintain tests**: Update tests when code changes

---

## Troubleshooting Tests

### Tests Failing Locally

```bash
# Clear Jest cache
npm test -- --clearCache

# Run specific test
npm test -- auth.test.ts

# Run with verbose output
npm test -- --verbose

# Run with debugging
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Database Issues in Tests

```typescript
// Ensure database is clean before tests
beforeEach(async () => {
  await prisma.message.deleteMany({})
  await prisma.user.deleteMany({})
})

// Disconnect after all tests
afterAll(async () => {
  await prisma.$disconnect()
})
```

### Async Test Issues

```typescript
// Use async/await
it('should fetch data', async () => {
  const data = await fetchData()
  expect(data).toBeDefined()
})

// Or return promise
it('should fetch data', () => {
  return fetchData().then(data => {
    expect(data).toBeDefined()
  })
})
```

---

## Resources

- [Jest Documentation](https://jestjs.io/)
- [Playwright Documentation](https://playwright.dev/)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [k6 Documentation](https://k6.io/docs/)

---

**Last Updated**: February 12, 2026
**Next Review**: After Phase 2 completion
