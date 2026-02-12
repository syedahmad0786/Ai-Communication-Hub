# AI Communication Hub - API Documentation

Complete API reference for the AI Communication Hub backend.

## Base URL

```
http://localhost:3000/api
```

## Authentication

All endpoints (except `/auth/register` and `/auth/login`) require JWT authentication.

**Header Format**:
```
Authorization: Bearer <jwt-token>
```

**Token Expiration**: 7 days

## Response Format

All responses are JSON with the following structure:

**Success Response**:
```json
{
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

**Error Response**:
```json
{
  "error": "Error message describing what went wrong"
}
```

## Status Codes

- `200` - OK (successful GET, PATCH)
- `201` - Created (successful POST)
- `400` - Bad Request (invalid input)
- `401` - Unauthorized (missing/invalid token)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

---

## Authentication Endpoints

### Register User

**Endpoint**: `POST /auth/register`

**Description**: Create a new user account

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe"
}
```

**Response** (201):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2024-02-12T10:30:00Z"
  }
}
```

**Validation Rules**:
- Email must be unique
- Password must be at least 8 characters
- Name is optional (defaults to email prefix)

---

### Login User

**Endpoint**: `POST /auth/login`

**Description**: Authenticate user and receive JWT token

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response** (200):
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error Cases**:
- Invalid email or password (401)
- User not found (401)

---

## User Endpoints

### Get User Profile

**Endpoint**: `GET /user`

**Description**: Fetch authenticated user's profile information

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2024-02-12T10:30:00Z",
    "updatedAt": "2024-02-12T10:30:00Z"
  }
}
```

---

### Update User Profile

**Endpoint**: `PATCH /user`

**Description**: Update user's name or email

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "name": "Jane Doe",
  "email": "newemail@example.com"
}
```

**Response** (200):
```json
{
  "message": "User updated successfully",
  "user": {
    "id": "user-123",
    "email": "newemail@example.com",
    "name": "Jane Doe",
    "updatedAt": "2024-02-12T11:00:00Z"
  }
}
```

**Validation**:
- Email must be unique (if changed)
- Name is optional

---

## Message Endpoints

### List Messages

**Endpoint**: `GET /messages`

**Description**: Fetch all messages with optional filtering and pagination

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Query Parameters**:
- `platform` (optional): Filter by platform (gmail, outlook, slack, whatsapp, teams, telegram)
- `status` (optional): Filter by status (unread, read, archived)
- `search` (optional): Search in subject, content, sender name/email
- `limit` (optional): Number of results per page (default: 50, max: 100)
- `offset` (optional): Pagination offset (default: 0)

**Example Request**:
```
GET /messages?platform=gmail&status=unread&limit=20&offset=0
```

**Response** (200):
```json
{
  "messages": [
    {
      "id": "msg-123",
      "platform": "gmail",
      "subject": "Project Update",
      "content": "Here's the latest update...",
      "senderName": "John Smith",
      "senderEmail": "john@example.com",
      "isRead": false,
      "isArchived": false,
      "receivedAt": "2024-02-12T10:30:00Z",
      "aiSummary": "John is providing a project update with key milestones.",
      "priority": "high"
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

---

### Create Message

**Endpoint**: `POST /messages`

**Description**: Create a new message (typically for testing or manual entry)

**Headers**:
```
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "platform": "gmail",
  "subject": "Meeting Tomorrow",
  "content": "Let's discuss the project tomorrow at 2 PM.",
  "senderName": "Jane Doe",
  "senderEmail": "jane@example.com",
  "priority": "high"
}
```

**Response** (201):
```json
{
  "message": "Message created successfully",
  "data": {
    "id": "msg-456",
    "platform": "gmail",
    "subject": "Meeting Tomorrow",
    "content": "Let's discuss the project tomorrow at 2 PM.",
    "senderName": "Jane Doe",
    "senderEmail": "jane@example.com",
    "priority": "high",
    "receivedAt": "2024-02-12T11:00:00Z"
  }
}
```

**Validation**:
- All fields except priority are required
- Platform must be valid (gmail, outlook, slack, whatsapp, teams, telegram)
- Priority defaults to "medium"

---

### Get Message Details

**Endpoint**: `GET /messages/[id]`

**Description**: Fetch a specific message with related tasks and suggested replies

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "message": {
    "id": "msg-123",
    "platform": "gmail",
    "subject": "Project Update",
    "content": "Here's the latest update...",
    "senderName": "John Smith",
    "senderEmail": "john@example.com",
    "isRead": true,
    "isArchived": false,
    "receivedAt": "2024-02-12T10:30:00Z",
    "aiSummary": "John is providing a project update with key milestones.",
    "priority": "high",
    "tasks": [
      {
        "id": "task-123",
        "title": "Review project timeline",
        "isCompleted": false,
        "priority": "high"
      }
    ],
    "suggestedReplies": [
      {
        "id": "reply-123",
        "content": "Thanks for the update. I'll review the timeline and get back to you.",
        "confidence": 0.92
      }
    ]
  }
}
```

**Note**: Automatically marks message as read

---

### Update Message

**Endpoint**: `PATCH /messages/[id]`

**Description**: Update message properties (read status, archive, priority)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "isRead": true,
  "isArchived": false,
  "priority": "medium"
}
```

**Response** (200):
```json
{
  "message": "Message updated successfully",
  "data": {
    "id": "msg-123",
    "isRead": true,
    "isArchived": false,
    "priority": "medium"
  }
}
```

---

### Delete Message

**Endpoint**: `DELETE /messages/[id]`

**Description**: Delete a message (soft delete - archives it)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "message": "Message deleted successfully"
}
```

---

### Get Suggested Replies

**Endpoint**: `GET /messages/[id]/replies`

**Description**: Fetch AI-suggested replies for a message

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "replies": [
    {
      "id": "reply-123",
      "content": "Thanks for the update. I'll review and get back to you.",
      "confidence": 0.92,
      "createdAt": "2024-02-12T10:35:00Z"
    },
    {
      "id": "reply-124",
      "content": "Great! Can you send me the detailed breakdown?",
      "confidence": 0.87,
      "createdAt": "2024-02-12T10:35:00Z"
    }
  ]
}
```

---

### Create Suggested Reply

**Endpoint**: `POST /messages/[id]/replies`

**Description**: Create a new suggested reply for a message

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "content": "Thanks for the update. I'll review and get back to you.",
  "confidence": 0.92
}
```

**Response** (201):
```json
{
  "message": "Suggested reply created successfully",
  "data": {
    "id": "reply-125",
    "content": "Thanks for the update. I'll review and get back to you.",
    "confidence": 0.92,
    "createdAt": "2024-02-12T10:40:00Z"
  }
}
```

**Validation**:
- Content is required
- Confidence must be between 0 and 1

---

## Task Endpoints

### List Tasks

**Endpoint**: `GET /tasks`

**Description**: Fetch all tasks with optional filtering and pagination

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Query Parameters**:
- `status` (optional): Filter by status (pending, completed, archived)
- `priority` (optional): Filter by priority (low, medium, high)
- `limit` (optional): Number of results per page (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Example Request**:
```
GET /tasks?status=pending&priority=high&limit=20
```

**Response** (200):
```json
{
  "tasks": [
    {
      "id": "task-123",
      "title": "Review project timeline",
      "description": "Review the Q1 project timeline and provide feedback",
      "priority": "high",
      "isCompleted": false,
      "isArchived": false,
      "dueDate": "2024-02-15T17:00:00Z",
      "createdAt": "2024-02-12T10:30:00Z",
      "messageId": "msg-123"
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

---

### Create Task

**Endpoint**: `POST /tasks`

**Description**: Create a new task

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "title": "Review project timeline",
  "description": "Review the Q1 project timeline and provide feedback",
  "priority": "high",
  "dueDate": "2024-02-15T17:00:00Z",
  "messageId": "msg-123"
}
```

**Response** (201):
```json
{
  "message": "Task created successfully",
  "data": {
    "id": "task-456",
    "title": "Review project timeline",
    "description": "Review the Q1 project timeline and provide feedback",
    "priority": "high",
    "dueDate": "2024-02-15T17:00:00Z",
    "isCompleted": false,
    "createdAt": "2024-02-12T11:00:00Z"
  }
}
```

**Validation**:
- Title is required
- Priority defaults to "medium"
- Due date is optional
- Message ID is optional (for linking to source message)

---

### Get Task Details

**Endpoint**: `GET /tasks/[id]`

**Description**: Fetch a specific task with related message

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "task": {
    "id": "task-123",
    "title": "Review project timeline",
    "description": "Review the Q1 project timeline and provide feedback",
    "priority": "high",
    "isCompleted": false,
    "isArchived": false,
    "dueDate": "2024-02-15T17:00:00Z",
    "createdAt": "2024-02-12T10:30:00Z",
    "message": {
      "id": "msg-123",
      "subject": "Project Update",
      "senderName": "John Smith",
      "platform": "gmail"
    }
  }
}
```

---

### Update Task

**Endpoint**: `PATCH /tasks/[id]`

**Description**: Update task properties

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "title": "Review project timeline",
  "description": "Updated description",
  "priority": "medium",
  "isCompleted": true,
  "isArchived": false,
  "dueDate": "2024-02-16T17:00:00Z"
}
```

**Response** (200):
```json
{
  "message": "Task updated successfully",
  "data": {
    "id": "task-123",
    "title": "Review project timeline",
    "description": "Updated description",
    "priority": "medium",
    "isCompleted": true,
    "isArchived": false,
    "dueDate": "2024-02-16T17:00:00Z"
  }
}
```

---

### Delete Task

**Endpoint**: `DELETE /tasks/[id]`

**Description**: Delete a task (soft delete - archives it)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "message": "Task deleted successfully"
}
```

---

## Connected Accounts Endpoints

### List Connected Accounts

**Endpoint**: `GET /accounts`

**Description**: Fetch all connected OAuth accounts

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "accounts": [
    {
      "id": "account-123",
      "platform": "gmail",
      "email": "user@gmail.com",
      "displayName": "Gmail Account",
      "isActive": true,
      "lastSyncedAt": "2024-02-12T10:30:00Z",
      "createdAt": "2024-02-10T08:00:00Z"
    },
    {
      "id": "account-124",
      "platform": "outlook",
      "email": "user@outlook.com",
      "displayName": "Outlook Account",
      "isActive": true,
      "lastSyncedAt": "2024-02-12T10:25:00Z",
      "createdAt": "2024-02-11T09:00:00Z"
    }
  ]
}
```

---

### Connect New Account

**Endpoint**: `POST /accounts`

**Description**: Create a new connected account (typically called after OAuth callback)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "platform": "gmail",
  "email": "user@gmail.com",
  "displayName": "Gmail Account",
  "accessToken": "ya29.a0AfH6SMBx...",
  "refreshToken": "1//0gF...",
  "expiresAt": "2024-02-13T10:30:00Z"
}
```

**Response** (201 or 200):
```json
{
  "message": "Account connected successfully",
  "data": {
    "id": "account-123",
    "platform": "gmail",
    "email": "user@gmail.com",
    "displayName": "Gmail Account",
    "isActive": true,
    "createdAt": "2024-02-12T11:00:00Z"
  }
}
```

**Note**: If account already exists, it will be updated instead (returns 200)

---

### Get Account Details

**Endpoint**: `GET /accounts/[id]`

**Description**: Fetch a specific connected account

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "account": {
    "id": "account-123",
    "platform": "gmail",
    "email": "user@gmail.com",
    "displayName": "Gmail Account",
    "isActive": true,
    "lastSyncedAt": "2024-02-12T10:30:00Z",
    "createdAt": "2024-02-10T08:00:00Z",
    "updatedAt": "2024-02-12T10:30:00Z"
  }
}
```

---

### Update Account

**Endpoint**: `PATCH /accounts/[id]`

**Description**: Update account properties (display name, active status)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Request Body**:
```json
{
  "displayName": "My Gmail Account",
  "isActive": true
}
```

**Response** (200):
```json
{
  "message": "Account updated successfully",
  "data": {
    "id": "account-123",
    "platform": "gmail",
    "email": "user@gmail.com",
    "displayName": "My Gmail Account",
    "isActive": true
  }
}
```

---

### Disconnect Account

**Endpoint**: `DELETE /accounts/[id]`

**Description**: Disconnect an account (soft delete - marks as inactive)

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Response** (200):
```json
{
  "message": "Account disconnected successfully"
}
```

---

## Analytics Endpoints

### Get Analytics Data

**Endpoint**: `GET /analytics`

**Description**: Fetch analytics and insights for the authenticated user

**Headers**:
```
Authorization: Bearer <jwt-token>
```

**Query Parameters**:
- `period` (optional): Time period (day, week, month, all - default: month)

**Example Request**:
```
GET /analytics?period=month
```

**Response** (200):
```json
{
  "summary": {
    "totalMessages": 250,
    "unreadMessages": 15,
    "messagesInPeriod": 45,
    "totalTasks": 30,
    "completedTasks": 22,
    "pendingTasks": 8,
    "connectedAccounts": 3
  },
  "statistics": {
    "taskCompletionRate": 73.33,
    "readRate": 94,
    "averageMessagesPerDay": 1.5
  },
  "breakdown": {
    "byPlatform": [
      {
        "platform": "gmail",
        "count": 120
      },
      {
        "platform": "slack",
        "count": 80
      },
      {
        "platform": "outlook",
        "count": 50
      }
    ],
    "byPriority": [
      {
        "priority": "high",
        "count": 30
      },
      {
        "priority": "medium",
        "count": 150
      },
      {
        "priority": "low",
        "count": 70
      }
    ]
  },
  "period": "month"
}
```

---

## Webhook Endpoints

### Sync Messages Webhook

**Endpoint**: `POST /webhooks/sync`

**Description**: Webhook endpoint for receiving messages from external platforms

**Headers**:
```
Content-Type: application/json
x-webhook-signature: <hmac-sha256-signature> (optional but recommended)
```

**Request Body**:
```json
{
  "userId": "user-123",
  "platform": "gmail",
  "messages": [
    {
      "externalId": "msg-abc123",
      "subject": "Project Update",
      "content": "Here's the latest update on the project...",
      "senderName": "John Smith",
      "senderEmail": "john@example.com",
      "receivedAt": "2024-02-12T10:30:00Z",
      "priority": "high"
    },
    {
      "externalId": "msg-abc124",
      "subject": "Meeting Tomorrow",
      "content": "Let's discuss the project tomorrow at 2 PM.",
      "senderName": "Jane Doe",
      "senderEmail": "jane@example.com",
      "receivedAt": "2024-02-12T11:00:00Z",
      "priority": "medium"
    }
  ]
}
```

**Response** (200):
```json
{
  "message": "Messages synced successfully",
  "created": 2,
  "updated": 0,
  "total": 2
}
```

**Webhook Signature Verification**:

```javascript
// Generate signature (Node.js example)
const crypto = require('crypto');
const secret = process.env.WEBHOOK_SECRET;
const payload = JSON.stringify(body);
const signature = crypto
  .createHmac('sha256', secret)
  .update(payload)
  .digest('hex');

// Include in header
headers['x-webhook-signature'] = signature;
```

---

### Webhook Health Check

**Endpoint**: `GET /webhooks/sync`

**Description**: Health check endpoint for webhook

**Response** (200):
```json
{
  "status": "operational",
  "message": "Webhook endpoint is ready to receive messages"
}
```

---

## Error Handling

### Common Error Responses

**Invalid Input** (400):
```json
{
  "error": "Missing required fields: email, password"
}
```

**Unauthorized** (401):
```json
{
  "error": "Unauthorized"
}
```

**Not Found** (404):
```json
{
  "error": "Message not found"
}
```

**Server Error** (500):
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. For production, consider:
- 100 requests per minute per user
- 1000 requests per hour per user
- Webhook endpoints: 10 requests per second

---

## Pagination

List endpoints support pagination with `limit` and `offset` parameters:

```
GET /messages?limit=20&offset=40
```

Response includes pagination metadata:
```json
{
  "pagination": {
    "total": 250,
    "limit": 20,
    "offset": 40,
    "hasMore": true
  }
}
```

---

## Filtering & Search

### Message Filtering

```
GET /messages?platform=gmail&status=unread&search=project
```

- `platform`: gmail, outlook, slack, whatsapp, teams, telegram
- `status`: unread, read, archived
- `search`: Searches in subject, content, sender name/email

### Task Filtering

```
GET /tasks?status=pending&priority=high
```

- `status`: pending, completed, archived
- `priority`: low, medium, high

---

## Best Practices

1. **Always include Authorization header** for authenticated endpoints
2. **Handle rate limiting** - implement exponential backoff for retries
3. **Validate input** - check required fields before sending
4. **Use pagination** - don't fetch all records at once
5. **Cache responses** - reduce API calls for frequently accessed data
6. **Handle errors gracefully** - implement proper error handling
7. **Use webhooks** - for real-time message sync instead of polling
8. **Secure API keys** - never expose in client-side code

---

## Examples

### Complete Workflow Example

```bash
# 1. Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123",
    "name": "John Doe"
  }'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
# Response includes: token

# 3. Get user profile
curl -X GET http://localhost:3000/api/user \
  -H "Authorization: Bearer <token>"

# 4. Connect Gmail account
curl -X POST http://localhost:3000/api/accounts \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "platform": "gmail",
    "email": "user@gmail.com",
    "displayName": "Gmail Account",
    "accessToken": "ya29.a0AfH6SMBx...",
    "refreshToken": "1//0gF..."
  }'

# 5. Fetch messages
curl -X GET "http://localhost:3000/api/messages?platform=gmail&limit=10" \
  -H "Authorization: Bearer <token>"

# 6. Create task from message
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Review project timeline",
    "priority": "high",
    "messageId": "msg-123"
  }'

# 7. Get analytics
curl -X GET "http://localhost:3000/api/analytics?period=month" \
  -H "Authorization: Bearer <token>"
```

---

## Support

For API issues or questions:
- Check error messages carefully
- Review this documentation
- Check server logs for detailed errors
- Contact: ahmadbukhari4245@gmail.com
