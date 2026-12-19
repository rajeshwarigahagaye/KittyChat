# Database Setup Complete

## Configuration

The application is now configured to use SQLite with Prisma 7 and the libSQL adapter.

### Turso Production Schema

The Prisma schema remains SQLite-compatible and is used by both local SQLite and
Turso. Prisma CLI loads `.env.local` through `prisma.config.ts`. For Turso, do
not use `prisma db push`; generate SQL from the schema and apply it with the
Turso CLI:

```powershell
New-Item -ItemType Directory -Force .\prisma\migrations\20261214120000_init | Out-Null
npx prisma migrate diff --from-empty --to-schema=prisma/schema.prisma --script --output=prisma\migrations\20261214120000_init\migration.sql
cmd /c "turso db shell kitty-production < prisma\migrations\20261214120000_init\migration.sql"
```

The Turso CLI must already be authenticated. Review the generated SQL before
applying it. These commands do not target or delete the local `dev.db`.

### Messaging Schema Update

The message inbox adds attachment metadata and per-user read markers. Apply the
additive migration to the target Turso database before deploying code that uses
these fields:

```powershell
cmd /c "turso db shell kitty-production < prisma\migrations\20261217140000_message_read_attachments\migration.sql"
```

For a local SQLite database, use `npx prisma db push` with `DATABASE_URL` set to
that local database. Do not run that command with the Turso URL.

### Database Details
- **Provider**: SQLite (via libSQL adapter)
- **Database File**: `dev.db` (located in project root)
- **Prisma Version**: 7.4.1
- **Adapter**: @prisma/adapter-libsql
- **Client Library**: @libsql/client@0.8.0

### Files Modified
1. `prisma/schema.prisma` - Changed provider to "sqlite"
2. `prisma.config.ts` - Configured datasource URL
3. `.env` - Set DATABASE_URL to "file:./dev.db"
4. `lib/prisma.js` - Updated to use libSQL adapter
5. `src/lib/prisma.js` - Updated to use libSQL adapter

### Database Schema
The following models are available:
- **User** - User profiles with bio, location, followers, following
- **Post** - User posts
- **Follow** - Follow relationships between users
- **Conversation** - Chat conversations
- **Message** - Chat messages

### Commands
- Generate Prisma Client: `npx prisma generate`
- Push schema changes: `npx prisma db push`
- Open Prisma Studio: `npx prisma studio`

### Development Server
The Next.js development server is running at:
- Local: http://localhost:3000
- Network: http://192.168.170.120:3000

### Testing
Database connection has been verified and all tables are accessible.

## Why SQLite?
SQLite was chosen because:
1. No installation required (unlike PostgreSQL/Docker)
2. Perfect for development and testing
3. File-based database (easy to backup/reset)
4. Fully supported by Prisma 7 with libSQL adapter

## Migration to PostgreSQL (Optional)
If you want to use PostgreSQL in production:
1. Install Docker Desktop
2. Run `docker-compose up -d` (uses the provided docker-compose.yml)
3. Update `.env` DATABASE_URL to PostgreSQL connection string
4. Change `prisma/schema.prisma` provider to "postgresql"
5. Run `npx prisma db push`


## Clerk Middleware Configuration

The Clerk authentication middleware has been properly configured in `proxy.ts` (Next.js 16 convention).

### Configuration Details
- **File**: `proxy.ts` (root directory)
- **Middleware**: `clerkMiddleware` with route protection
- **Public Routes**: `/`, `/sign-in`, `/sign-up`, `/api/webhooks`
- **Protected Routes**: All other routes require authentication

### How It Works
1. The middleware runs on all routes matching the config matcher
2. Public routes are accessible without authentication
3. All other routes (including API routes) require valid Clerk authentication
4. The `auth()` function in API routes now works correctly

### Note
Next.js 16 uses `proxy.ts` instead of `middleware.ts`. The proxy file must be in the root directory (not in `src/`).


## Clerk + Prisma Integration

Your Prisma database is automatically synced with Clerk authentication through webhooks.

### How It Works
1. When users sign up/update/delete in Clerk, webhooks sync changes to Prisma
2. User IDs are the same in both Clerk and Prisma (no separate ID generation)
3. All user-related data (posts, follows, messages) uses the Clerk user ID

### Setup Webhooks
See `CLERK_PRISMA_SYNC.md` for detailed setup instructions.

### Quick Commands
```bash
# Sync existing Clerk users to database
node scripts/sync-clerk-users.js

# Check if a specific user is synced
node scripts/check-user-sync.js <userId>

# Test current user sync (visit in browser while signed in)
http://localhost:3000/api/user/me
```

### Files
- `app/api/webhooks/clerk/route.js` - Webhook handler
- `scripts/sync-clerk-users.js` - Bulk sync script
- `scripts/check-user-sync.js` - Check individual user
- `app/api/user/me/route.js` - Test endpoint
- `CLERK_PRISMA_SYNC.md` - Full documentation
