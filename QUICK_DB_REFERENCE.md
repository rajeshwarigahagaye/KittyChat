# Quick Database Reference Card

## 🚀 Quick Commands

```bash
# Test database connections (visual)
http://localhost:3000/db-test

# Test database connections (API)
http://localhost:3000/api/user/test-db

# Sync Clerk users to database
node scripts/sync-clerk-users.js

# Check specific user
node scripts/check-user-sync.js <userId>

# View database GUI
npx prisma studio

# Regenerate Prisma client
npx prisma generate

# Push schema changes
npx prisma db push
```

## 📊 Database Models

```
User
├── Posts (one-to-many)
├── Followers (many-to-many via Follow)
├── Following (many-to-many via Follow)
├── Messages (one-to-many)
└── Conversations (many-to-many)
```

## 🔌 Connected Components

| Component | API Endpoint | Database Operation |
|-----------|--------------|-------------------|
| User Profile | `/api/profile/stats` | Read user stats |
| About Me | `/api/profile/update` | Update bio/location |
| User Search | `/api/users` | Search users |
| Follow Button | `/api/follow` | Create/delete follow |
| Messages | `/api/conversations` | Read conversations |
| Send Message | `/api/send-message` | Create message |

## ✅ Health Check

Visit: `http://localhost:3000/db-test`

Should show:
- ✅ User Exists
- ✅ Can Read
- ✅ Can Write
- 📊 All statistics
- 👥 Recent activity

## 🐛 Quick Fixes

**User not synced?**
```bash
node scripts/sync-clerk-users.js
```

**Database error?**
```bash
npx prisma generate
npx prisma db push
```

**Need to reset?**
```bash
rm dev.db
npx prisma db push
node scripts/sync-clerk-users.js
```

## 📁 Key Files

- `dev.db` - Database file
- `prisma/schema.prisma` - Schema
- `lib/prisma.js` - Database client
- `app/api/profile/*` - Profile APIs
- `app/api/follow/*` - Follow APIs
- `app/api/webhooks/clerk/*` - Sync webhook

## 🎯 Status

✅ Database: Connected  
✅ Prisma: Generated  
✅ APIs: Working  
✅ Components: Connected  
✅ Clerk Sync: Configured  

**All systems operational!**
