import { auth } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import MessageCenter from '@/components/MessageCenter';
import prisma from '@/lib/prisma';

export default async function ChatPage({ params }) {
  const { conversationId } = await params;
  const { userId } = await auth();
  if (!userId) notFound();

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      users: { some: { id: userId } },
    },
    select: { id: true },
  });
  if (!conversation) notFound();

  return <MessageCenter />;
}
