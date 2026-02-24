'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { pusherServer } from '@/lib/pusher-server';

export async function sendMessageAction(chatId, text) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) {
    throw new Error('Unauthorized');
  }

  const messagePayload = {
    id: Date.now().toString(),
    text,
    userId,
    userImage: user.imageUrl,
    senderName: user.firstName || 'Anonymous',
    createdAt: new Date().toISOString(),
  };

  await pusherServer.trigger(chatId, 'new-message', messagePayload);

  return { success: true };
}
