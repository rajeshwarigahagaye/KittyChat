import { auth } from '@clerk/nextjs/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ChatBox from '@/components/ChatBox';
import MessageSidebar from '@/modules/chat/MessageSidebar';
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
    include: {
      users: { select: { id: true, username: true, imageUrl: true } },
    },
  });
  if (!conversation) notFound();

  const initialMessages = await prisma.message.findMany({
    where: { conversationId },
    include: { sender: true },
    orderBy: { createdAt: 'asc' }
  });

  return (
    <section className="message-page message-direct-page">
      <div className="message-layout">
        <MessageSidebar />
        <div className="message-window">
          <header className="message-window-header">
            <Link href="/message" className="message-direct-back">Messages</Link>
            <img src={conversation.users.find((member) => member.id !== userId)?.imageUrl || "/cat_Logo.jpeg"} alt="" />
            <div>
              <div className="message-window-title">{conversation.users.find((member) => member.id !== userId)?.username || "Kitty member"}</div>
              <div className="message-window-status">Private chat</div>
            </div>
          </header>
          <ChatBox
            conversationId={conversationId}
            initialMessages={JSON.parse(JSON.stringify(initialMessages))}
          />
        </div>
      </div>
    </section>
  );
}
