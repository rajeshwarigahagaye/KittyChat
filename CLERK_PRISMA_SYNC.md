# Clerk + Prisma Database Sync

This document explains how Clerk authentication is integrated with your Prisma database.

## Overview

Your application uses Clerk for authentication and Prisma for data storage. The two systems are synced automatically through webhooks.

## How It Works

### 1. Webhook Integration

When users sign up, update their profile, or delete their account in Clerk, webhooks automatically sync these changes to your Prisma database.

**Webhook Handler**: `app/api/webhooks/clerk/route.js`

**Supported Events**:
- `user.created` - Creates a new user in Prisma database
- `user.updated` - Updates existing user data in Prisma database
- `user.deleted` - Deletes user and all related data from Prisma database

### 2. Data Flow

```
Clerk User Action → Clerk Webhook → Your API → Prisma Database
```

**Example**: When a user signs up:
1. User creates account in Clerk
2. Clerk sends `user.created` webhook to your API
3. Webhook handler creates user record in Prisma database
4. User data is now available for your app features (posts, follows, messages, etc.)

## Setup Instructions

### Step 1: Configure Clerk Webhook

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Select your application
3. Navigate to **Webhooks** in the sidebar
4. Click **Add Endpoint**
5. Enter your webhook URL:
   - Development: `https://your-ngrok-url.ngrok.io/api/webhooks/clerk`
   - Production: `https://yourdomain.com/api/webhooks/clerk`
6. Subscribe to these events:
   - `user.created`
   - `user.updated`
   - `user.deleted`
7. Copy the **Signing Secret** and add it to your `.env` file as `CLERK_WEBHOOK_SECRET`

### Step 2: Test Webhook (Development)

For local development, you need to expose your localhost to the internet:

**Using ngrok**:
```bash
# Install ngrok
npm install -g ngrok

# Start your dev server
npm run dev

# In another terminal, expose port 3000
ngrok http 3000

# Copy the ngrok URL and use it in Clerk webhook settings
```

### Step 3: Sync Existing Users

If you already have users in Clerk, sync them to your database:

```bash
node scripts/sync-clerk-users.js
```

This script will:
- Fetch all users from Clerk
- Create/update them in your Prisma database
- Show a summary of synced users

## User Data Mapping

| Clerk Field | Prisma Field | Notes |
|-------------|--------------|-------|
| `id` | `id` | Primary key (same in both systems) |
| `emailAddresses[0].emailAddress` | `email` | Primary email |
| `imageUrl` | `imageUrl` | Profile picture URL |
| `username` | `username` | Falls back to email prefix if not set |
| - | `bio` | Defaults to empty string |
| - | `location` | Defaults to null |

When `/api/user/ensure` finds an existing record with the Clerk user's email but a different ID, it updates the record's ID to the current Clerk ID. This preserves the user's existing profile data and related records while restoring the ID mapping.

## Database Schema

Your Prisma User model includes:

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

## Cascading Deletes

When a user is deleted from Clerk, the webhook automatically deletes:
- User record
- All user posts
- All follow relationships
- All messages
- All conversations (if no other participants)

This is handled by Prisma's `onDelete: Cascade` configuration.

## Accessing User Data

### In API Routes

```javascript
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(req) {
  const { userId } = await auth();
  
  // Get user from Prisma database
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      posts: true,
      followers: true,
      following: true,
    },
  });
  
  return Response.json(user);
}
```

### In Server Components

```javascript
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export default async function ProfilePage() {
  const { userId } = await auth();
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  
  return <div>{user.username}</div>;
}
```

## Troubleshooting

### Webhook Not Firing

1. Check that webhook URL is correct in Clerk Dashboard
2. Verify `CLERK_WEBHOOK_SECRET` is set in `.env`
3. Check webhook logs in Clerk Dashboard
4. For local dev, ensure ngrok is running

### User Not Syncing

1. Check server logs for webhook errors
2. Verify Prisma database is accessible
3. Run sync script: `node scripts/sync-clerk-users.js`
4. Check that user has an email address in Clerk

### Database Errors

1. Ensure Prisma schema is up to date: `npx prisma generate`
2. Check database connection: `npx prisma db push`
3. Verify libSQL adapter is installed: `npm list @prisma/adapter-libsql`

## Security Notes

- Webhook endpoint is public but verified using Clerk's signing secret
- Never expose `CLERK_WEBHOOK_SECRET` in client-side code
- User IDs from Clerk are used as primary keys (no separate ID generation needed)
- All API routes are protected by Clerk middleware in `proxy.ts`

## Testing

To test the integration:

1. Sign up a new user in your app
2. Check server logs for webhook processing
3. Query database to verify user was created:
   ```bash
   npx prisma studio
   ```
4. Update user profile in Clerk Dashboard
5. Verify changes appear in Prisma database

## Production Checklist

- [ ] Webhook URL points to production domain
- [ ] `CLERK_WEBHOOK_SECRET` is set in production environment
- [ ] Database is accessible from production server
- [ ] Webhook events are subscribed in Clerk Dashboard
- [ ] Run initial user sync if migrating existing users
- [ ] Monitor webhook logs for errors
- [ ] Set up database backups

## Additional Resources

- [Clerk Webhooks Documentation](https://clerk.com/docs/integrations/webhooks)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
