import { auth, currentUser } from '@clerk/nextjs/server';
import { pusherServer } from '@/lib/pusher-server';
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  try {
    const { userId } = await auth();

    if (!userId) return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });

    let body;
    try {
      body = await req.formData();
    } catch {
      return NextResponse.json({ error: 'Invalid authorization request.' }, { status: 400 });
    }

    const socketId = body.get('socket_id');
    const channelName = body.get('channel_name');
    if (
      typeof socketId !== 'string' ||
      !/^\d+\.\d+$/.test(socketId) ||
      typeof channelName !== 'string'
    ) {
      return NextResponse.json({ error: 'Invalid authorization request.' }, { status: 400 });
    }

    const isOnlinePresence = channelName === 'presence-online';
    const match = /^(private|presence)-chat-(.+)$/.exec(channelName);
    if (!isOnlinePresence && !match) {
      return NextResponse.json({ error: 'Channel access denied.' }, { status: 403 });
    }

    if (match) {
      const conversationId = match[2];
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          users: { some: { id: userId } },
        },
        select: { id: true },
      });
      if (!conversation) {
        return NextResponse.json({ error: 'Channel access denied.' }, { status: 403 });
      }
    }

    const user = await currentUser();
    const authResponse = pusherServer.authorizeChannel(socketId, channelName, {
      user_id: userId,
      user_info: {
        name: user?.firstName || 'Kitty member',
        avatar: user?.imageUrl || '',
      },
    });

    return NextResponse.json(authResponse);
  } catch (error) {
    logSafeError('PUSHER_AUTH_ERROR', error);
    return NextResponse.json({ error: 'Channel authorization failed.' }, { status: 500 });
  }
}
