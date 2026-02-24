import ChatBox from '@/components/ChatBox';
import prisma from '@/lib/prisma';

export default async function ChatPage({ params }) {
  const { conversationId } = params;

  const initialMessages = await prisma.message.findMany({
    where: { conversationId },
    include: { sender: true },
    orderBy: { createdAt: 'asc' }
  });

  return (
    <div className="max-w-2xl mx-auto p-10">
      <h1 className="text-2xl font-bold mb-4">Chat Room</h1>
      <ChatBox 
        conversationId={conversationId} 
        initialMessages={JSON.parse(JSON.stringify(initialMessages))} 
      />
    </div>
  );
}
