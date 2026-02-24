import { pusherServer } from '@/lib/pusher-server';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await pusherServer.trigger('chat-room', 'user-typing', {});
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
