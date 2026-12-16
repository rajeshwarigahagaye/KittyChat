# Chat/Messaging System

## Overview
Real-time chat system using Pusher for WebSocket communication and Clerk for authentication.

## Components

### ChatInput
- Message input field with emoji support
- Typing indicator trigger
- Send button with validation
- Accessibility features

### MessageBubble
- Message display with user avatar
- Timestamp formatting
- Read receipts (checkmarks)
- Responsive layout for sent/received messages

### Message Page
- Main chat interface
- Real-time message updates via Pusher
- Optimistic UI updates
- Error handling and loading states

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

Required packages:
- `pusher` - Server-side Pusher SDK
- `pusher-js` - Client-side Pusher SDK
- `lucide-react` - Icons
- `@clerk/nextjs` - Authentication

### 2. Configure Pusher
1. Create a free account at [pusher.com](https://pusher.com)
2. Create a new Channels app
3. Copy your credentials to `.env`:

```env
PUSHER_APP_ID=your_app_id
NEXT_PUBLIC_PUSHER_KEY=your_key
PUSHER_SECRET=your_secret
```

### 3. Configure Clerk
Ensure Clerk is set up with your keys in `.env`:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_secret
```

## API Routes

### POST /api/send-message
Broadcasts a new message to all connected clients via Pusher.

**Request Body:**
```json
{
  "id": 1234567890,
  "text": "Hello!",
  "userId": "user_123",
  "userImage": "https://...",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/typing
Broadcasts typing indicator to all connected clients.

## Features

- ✅ Real-time messaging
- ✅ Typing indicators
- ✅ Optimistic UI updates
- ✅ Error handling
- ✅ Loading states
- ✅ Dark mode support
- ✅ Accessibility features
- ✅ Read receipts UI
- ✅ Message timestamps
- ✅ User avatars

## Future Enhancements

- [ ] Message persistence (database)
- [ ] Message history loading
- [ ] File/image sharing
- [ ] Emoji picker integration
- [ ] Message editing/deletion
- [ ] User online status
- [ ] Multiple chat rooms
- [ ] Direct messaging
- [ ] Message search
- [ ] Notifications
