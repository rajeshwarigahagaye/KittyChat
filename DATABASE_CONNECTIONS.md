# Database Connections for User Components

This document explains how all user components are connected to the database.

## 🗄️ Database Overview

**Database Type**: SQLite with libSQL adapter  
**ORM**: Prisma 7.4.1  
**Database File**: `dev.db` (in project root)  
**Schema File**: `prisma/schema.prisma`

## 📊 Database Models

### User Model
The central model that connects to all other user-related data:

```prisma
model User {
  id             String         @id
  username       String?        @unique
  imageUrl       String?
  email          String         @unique
  bio            String?        @default("")
  location       String?
  conversations  Conversation[] @relation("UserConversations")
  messages       Message[]
  following      Follow[]       @relation("UserFollowing")
  followers      Follow[]       @relation("UserFollowers")
  posts          Post[]
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
}
```

### Related Models
- **Post**: User-created posts
- **Follow**: Follow relationships (followers/following)
- **Conversation**: Chat conversations
- **Message**: Chat messages

## 🔌 Component Database Connections

### 1. User Profile Page (`pages/you/User.jsx`)

**Connected APIs**:
- `GET /api/profile/stats` - Fetches user statistics

**Database Queries**:
```javascript
// Get followers count
await prisma.follow.count({ where: { followingId: userId } })

// Get following count
await prisma.follow.count({ where: { followerId: userId } })

// Get posts count
await prisma.post.count({ where: { userId } })

// Get user profile data
await prisma.user.findUnique({
  where: { id: userId },
  select: { bio, location, username, email, imageUrl }
})
```

**Features**:
- ✅ Display follower/following/post counts
- ✅ Show user bio and location
- ✅ Real-time stats from database

---

### 2. Editable About Me (`src/components/EditableAboutMe.jsx`)

**Connected APIs**:
- `POST /api/profile/update` - Updates user bio and location

**Database Queries**:
```javascript
// Update user profile
await prisma.user.update({
  where: { id: userId },
  data: { bio, location }
})
```

**Features**:
- ✅ Edit bio
- ✅ Edit location
- ✅ Save to database
- ✅ Real-time updates

---

### 3. User Search (`src/components/UserSearch.jsx`)

**Connected APIs**:
- `GET /api/users?query=...` - Search users by username/email

**Database Queries**:
```javascript
// Search users
await prisma.user.findMany({
  where: {
    OR: [
      { username: { contains: query } },
      { email: { contains: query } }
    ]
  },
  take: 10
})
```

**Features**:
- ✅ Real-time search
- ✅ Display user profiles
- ✅ Follow/unfollow buttons

---

### 4. Follow System (`app/api/follow/route.js`)

**Connected APIs**:
- `POST /api/follow` - Follow a user
- `DELETE /api/follow` - Unfollow a user
- `GET /api/follow` - Check follow status

**Database Queries**:
```javascript
// Follow user
await prisma.follow.create({
  data: {
    followerId: currentUserId,
    followingId: targetUserId
  }
})

// Unfollow user
await prisma.follow.delete({
  where: {
    followerId_followingId: {
      followerId: currentUserId,
      followingId: targetUserId
    }
  }
})

// Check if following
await prisma.follow.findUnique({
  where: {
    followerId_followingId: {
      followerId: currentUserId,
      followingId: targetUserId
    }
  }
})
```

**Features**:
- ✅ Follow/unfollow users
- ✅ Check follow status
- ✅ Update follower counts

---

### 5. Message System (`pages/message/Message.jsx`)

**Connected APIs**:
- `GET /api/conversations` - Get user conversations
- `POST /api/send-message` - Send a message

**Database Queries**:
```javascript
// Get conversations
await prisma.conversation.findMany({
  where: {
    users: { some: { id: userId } }
  },
  include: {
    messages: { take: 1, orderBy: { createdAt: 'desc' } },
    users: true
  }
})

// Create message
await prisma.message.create({
  data: {
    body: messageText,
    senderId: userId,
    conversationId: conversationId
  }
})
```

**Features**:
- ✅ View conversations
- ✅ Send messages
- ✅ Real-time updates via Pusher

---

### 6. Clerk Webhook Sync (`app/api/webhooks/clerk/route.js`)

**Automatic Sync**:
When users sign up/update/delete in Clerk, webhooks automatically sync to database.

**Database Queries**:
```javascript
// Create or update user
await prisma.user.upsert({
  where: { id: clerkUserId },
  update: { email, imageUrl, username },
  create: { id: clerkUserId, email, imageUrl, username, bio: '', location: null }
})

// Delete user
await prisma.user.delete({
  where: { id: clerkUserId }
})
```

**Features**:
- ✅ Automatic user creation
- ✅ Automatic user updates
- ✅ Automatic user deletion
- ✅ Cascading deletes for related data

---

## 🧪 Testing Database Connections

### Method 1: Visual Dashboard
Visit the test page while signed in:
```
http://localhost:3000/db-test
```

This shows:
- ✅ Connection status
- ✅ User data
- ✅ Statistics
- ✅ Recent activity
- ✅ Read/write tests

### Method 2: API Endpoint
```bash
curl http://localhost:3000/api/user/test-db
```

Returns JSON with:
- User data
- Statistics
- Recent posts/followers/following
- Connection test results

### Method 3: Command Line
```bash
# Check if user exists
node scripts/check-user-sync.js <userId>

# Sync all Clerk users
node scripts/sync-clerk-users.js
```

### Method 4: Prisma Studio
```bash
npx prisma studio
```
Opens a GUI to view and edit database records.

---

## 📝 API Endpoints Summary

| Endpoint | Method | Purpose | Database Query |
|----------|--------|---------|----------------|
| `/api/profile/stats` | GET | Get user stats | Count followers, following, posts |
| `/api/profile/update` | POST | Update profile | Update user bio/location |
| `/api/users` | GET | Search users | Find users by query |
| `/api/follow` | POST | Follow user | Create follow record |
| `/api/follow` | DELETE | Unfollow user | Delete follow record |
| `/api/follow` | GET | Check follow status | Find follow record |
| `/api/conversations` | GET | Get conversations | Find user conversations |
| `/api/send-message` | POST | Send message | Create message record |
| `/api/webhooks/clerk` | POST | Sync Clerk users | Upsert/delete user |
| `/api/user/test-db` | GET | Test connections | All operations |

---

## 🔧 Database Client Usage

### In API Routes
```javascript
import prisma from '@/lib/prisma';

export async function GET(req) {
  const users = await prisma.user.findMany();
  return Response.json(users);
}
```

### In Server Components
```javascript
import prisma from '@/lib/prisma';

export default async function Page() {
  const users = await prisma.user.findMany();
  return <div>{users.map(u => u.username)}</div>;
}
```

### In Client Components
```javascript
// Use API routes instead
const response = await fetch('/api/users');
const users = await response.json();
```

---

## 🚀 Quick Start

1. **Verify database exists**:
   ```bash
   ls dev.db
   ```

2. **Generate Prisma client**:
   ```bash
   npx prisma generate
   ```

3. **Sync your Clerk user**:
   ```bash
   node scripts/sync-clerk-users.js
   ```

4. **Test connections**:
   - Visit: http://localhost:3000/db-test
   - Or: http://localhost:3000/api/user/test-db

5. **View database**:
   ```bash
   npx prisma studio
   ```

---

## 🐛 Troubleshooting

### User not found in database
**Solution**: Run `node scripts/sync-clerk-users.js`

### Database locked error
**Solution**: Close Prisma Studio and restart dev server

### Prisma client not generated
**Solution**: Run `npx prisma generate`

### Connection errors
**Solution**: Check that `dev.db` exists and `@prisma/adapter-libsql` is installed

---

## 📚 Related Documentation

- `DATABASE_SETUP.md` - Database configuration
- `CLERK_PRISMA_SYNC.md` - Clerk integration
- `SETUP_SUMMARY.md` - Complete setup guide
- `prisma/schema.prisma` - Database schema

---

## ✅ Connection Checklist

- [x] Database file exists (`dev.db`)
- [x] Prisma client generated
- [x] User model with all relations
- [x] Profile stats API working
- [x] Profile update API working
- [x] User search API working
- [x] Follow/unfollow API working
- [x] Message system connected
- [x] Clerk webhook sync configured
- [x] Test endpoints available
- [x] All components connected

**Status**: ✅ All user components are connected to the database!
