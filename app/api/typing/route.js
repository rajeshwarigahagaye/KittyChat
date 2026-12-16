import { pusherServer } from '@/lib/pusher-server';
import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { logSafeError } from '@/utils/errorHandling';

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });

    await pusherServer.trigger('chat-room', 'user-typing', {});
    return NextResponse.json({ success: true });
  } catch (error) {
    logSafeError('TYPING_EVENT_ERROR', error);
    return NextResponse.json({ success: false, error: 'Typing status could not be sent.' }, { status: 500 });
  }
}
