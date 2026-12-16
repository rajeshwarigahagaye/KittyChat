import { randomUUID } from 'node:crypto';
import { pusherServer } from '@/lib/pusher-server';
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: 'Please enter a message and try again.' }, { status: 400 });
    }

    const text = typeof payload?.text === 'string' ? payload.text.trim() : '';

    if (!text) {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
    }
    if (text.length > 5000) {
      return NextResponse.json({ error: 'Messages must be 5000 characters or fewer.' }, { status: 400 });
    }

    const clientMessageId = payload.id;
    const messagePayload = {
      id: typeof clientMessageId === 'string' && clientMessageId.length <= 100
        ? clientMessageId
        : typeof clientMessageId === 'number' && Number.isSafeInteger(clientMessageId)
          ? clientMessageId
          : randomUUID(),
      text,
      userId,
      userImage: user.imageUrl || '',
      senderName: user.username || user.fullName || 'Kitty member',
      createdAt: new Date().toISOString(),
    };

    await pusherServer.trigger('chat-room', 'new-message', messagePayload);

    return NextResponse.json({ success: true });
  } catch (error) {
    logSafeError('MESSAGE_SEND_ERROR', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
