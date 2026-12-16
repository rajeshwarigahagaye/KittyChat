'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { pusherServer } from '@/lib/pusher-server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function sendMessageAction(chatId, text) {
  let userId;
  let user;
  try {
    ({ userId } = await auth());
    user = await currentUser();
  } catch (error) {
    logSafeError('CHAT_AUTHENTICATION_FAILED', error);
    throw new Error('Your session could not be verified. Please sign in again.');
  }

  if (!userId || !user) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const body = typeof text === 'string' ? text.trim() : '';
  if (!chatId || !body) throw new Error('A conversation and message are required.');
  if (body.length > 5000) throw new Error('Messages must be 5000 characters or fewer.');

  let conversation;
  try {
    conversation = await prisma.conversation.findFirst({
      where: { id: chatId, users: { some: { id: userId } } },
      select: { id: true },
    });
  } catch (error) {
    logSafeError('CHAT_CONVERSATION_LOOKUP_FAILED', error);
    throw new Error('The conversation could not be loaded. Please try again.');
  }
  if (!conversation) throw new Error('Conversation not found.');

  let message;
  try {
    message = await prisma.$transaction(async (transaction) => {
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
  } catch (error) {
    logSafeError('CHAT_MESSAGE_SAVE_FAILED', error);
    throw new Error('Your message could not be sent. Please try again.');
  }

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
    logSafeError('CHAT_LIVE_DELIVERY_FAILED', error);
  }

  return { success: true, message: messagePayload, realtime };
}
