import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const conversations = await prisma.conversation.findMany({
      where: { users: { some: { id: userId } } },
      include: {
        users: { select: { id: true, username: true, imageUrl: true } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: { body: true, createdAt: true, senderId: true },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });

    return NextResponse.json({
      conversations: conversations.map((conversation) => ({
        id: conversation.id,
        user: conversation.users.find((participant) => participant.id !== userId),
        lastMessage: conversation.messages[0] || null,
        updatedAt: conversation.lastMessageAt,
      })),
    });
  } catch (error) {
    console.error('[CONVERSATIONS_GET_ERROR]', error);
    return NextResponse.json({ error: 'Conversations could not be loaded.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { userId: currentUserId } = await auth();
    if (!currentUserId) return new NextResponse('Unauthorized', { status: 401 });

    const payload = await req.json();
    const targetUserId = typeof payload?.targetUserId === 'string' ? payload.targetUserId : '';
    if (!targetUserId || targetUserId === currentUserId) {
      return NextResponse.json({ error: 'Choose another Kitty member to message.' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: targetUserId }, select: { id: true } });
    if (!targetUser) return NextResponse.json({ error: 'That user could not be found.' }, { status: 404 });

    const existingConversation = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { users: { some: { id: currentUserId } } },
          { users: { some: { id: targetUserId } } }
        ]
      }
    });

    if (existingConversation) {
      return NextResponse.json(existingConversation);
    }

    const newConversation = await prisma.conversation.create({
      data: {
        users: {
          connect: [
            { id: currentUserId },
            { id: targetUserId }
          ]
        }
      }
    });

    return NextResponse.json(newConversation);
  } catch (error) {
    console.error('[CONVERSATION_CREATE_ERROR]', error);
    return NextResponse.json({ error: 'Conversation could not be started.' }, { status: 500 });
  }
}
