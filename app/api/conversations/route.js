import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { userId: currentUserId } = await auth();
    const { targetUserId } = await req.json();

    if (!currentUserId) return new NextResponse('Unauthorized', { status: 401 });

    const existingConversations = await prisma.conversation.findFirst({
      where: {
        isGroup: false,
        AND: [
          { users: { some: { id: currentUserId } } },
          { users: { some: { id: targetUserId } } }
        ]
      }
    });

    if (existingConversations) {
      return NextResponse.json(existingConversations);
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
    return new NextResponse('Internal Error', { status: 500 });
  }
}
