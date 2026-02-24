import { pusherServer } from '@/lib/pusher-server';
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { text, id, userImage, senderName } = await req.json();

    if (!text || text.trim() === '') {
      return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 });
    }

    const messagePayload = {
      id,
      text,
      userId,
      userImage,
      senderName,
      createdAt: new Date().toISOString(),
    };

    await pusherServer.trigger('chat-room', 'new-message', messagePayload);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Pusher Trigger Error:', error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
