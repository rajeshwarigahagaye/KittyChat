"use client";
import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs'; // NEED THIS for user.fullName
import { pusherClient } from '@/lib/pusher';
import ChatInput from './ChatInput';
import ChatHeader from './ChatHeader';
import ChatInput from './ChatInput';
import MessageBubble from './MessageBubble';

export default function ChatMain() {
  const { user } = useUser(); // Get authenticated user data
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    const channel = pusherClient.subscribe('chat-room');
    channel.bind('new-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });
    return () => pusherClient.unsubscribe('chat-room');
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text) => {
    try {
      // 1. Send the actual message
      const msgResponse = await fetch('/api/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text, 
          id: Date.now(), 
          userId: user?.id,
          userName: user?.fullName,
          userImage: user?.imageUrl,
          createdAt: new Date().toISOString() 
        })
      });

      if (!msgResponse.ok) throw new Error("Message failed");

      // 2. Trigger notification for the recipient
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: "New Chat Message",
          message: text.substring(0, 30) + "...", 
          senderName: user?.fullName || "Someone",
        })
      });

    } catch (err) {
      console.error("Communication Error:", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
      <ChatHeader name="Global Chat" />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <MessageBubble 
            key={m.id} 
            msg={m} 
            isMe={m.userId === user?.id} // Dynamically check if you sent it
          />
        ))}
        <div ref={scrollRef} />
      </div>
      <ChatInput onSendMessage={handleSend} />
      
    </div>
  );
}