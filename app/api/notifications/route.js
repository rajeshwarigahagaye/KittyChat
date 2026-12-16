import { randomUUID } from 'node:crypto';
import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { pusherServer } from '@/lib/pusher-server';
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: 'Notification details are invalid.' }, { status: 400 });
    }

    const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
    const message = typeof payload?.message === 'string' ? payload.message.trim() : '';
    if (!title || !message || title.length > 80 || message.length > 280) {
      return NextResponse.json({ error: 'Notification details are invalid.' }, { status: 400 });
    }

    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });
    }

    await pusherServer.trigger('notifications', 'new-notification', {
      id: randomUUID(),
      title,
      message,
      senderName: user.fullName || user.username || 'Kitty member',
      createdAt: new Date().toISOString(),
      read: false,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logSafeError('NOTIFICATION_SEND_ERROR', error);
    return NextResponse.json({ error: 'Your notification could not be sent.' }, { status: 500 });
  }
}