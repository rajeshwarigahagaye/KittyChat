'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { pusherServer } from '@/lib/pusher-server';
import prisma from '@/lib/prisma';

export async function sendMessageAction(chatId, text) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) {
    throw new Error('Unauthorized');
  }

  const body = typeof text === 'string' ? text.trim() : '';
  if (!chatId || !body) throw new Error('A conversation and message are required.');

  const conversation = await prisma.conversation.findFirst({
    where: { id: chatId, users: { some: { id: userId } } },
    select: { id: true },
  });
  if (!conversation) throw new Error('Conversation not found.');

  const message = await prisma.$transaction(async (transaction) => {
    const savedMessage = await transaction.message.create({
      data: {
        body,
        conversationId: conversation.id,
        senderId: userId,
      },
      include: { sender: { select: { imageUrl: true, username: true } } },
    });

    await transaction.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: savedMessage.createdAt },
    });
    return savedMessage;
  });

  const messagePayload = {
    id: message.id,
    text: body,
    body,
    userId,
    senderId: userId,
    userImage: message.sender.imageUrl || user.imageUrl,
    senderName: message.sender.username || user.firstName || 'Kitty member',
    createdAt: message.createdAt.toISOString(),
  };

  let realtime = true;
  try {
    await pusherServer.trigger(`private-chat-${chatId}`, 'new-message', messagePayload);
  } catch (error) {
    realtime = false;
    console.error('Message saved, but live delivery failed:', error);
  }

  return { success: true, message: messagePayload, realtime };
}
