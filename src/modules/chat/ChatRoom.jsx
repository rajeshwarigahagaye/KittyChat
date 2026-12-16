"use client";

import { useEffect, useState, useRef } from "react";
import { pusherClient } from '../../lib/pusher';
import { useUser } from "@clerk/nextjs";
import MessageInput from "./MessageInput";

export default function ChatRoom({ chatId, initialMessages = [] }) {
  const { user } = useUser();
  const [messages, setMessages] = useState(initialMessages);
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

 useEffect(() => {
  // Use the 'private-' prefix here!
  const channel = pusherClient.subscribe(`private-chat-${chatId}`);

  channel.bind("incoming-message", (newMessage) => {
    setMessages((prev) => [...prev, newMessage]);
  });

  return () => {
    pusherClient.unsubscribe(`private-chat-${chatId}`);
  };
}, [chatId]);

  return (
    <div className="flex flex-col h-[500px] w-full border rounded-lg bg-white shadow">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, index) => {
          const isMe = msg.senderId === user?.id;
          return (
            <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`rounded-lg px-3 py-2 max-w-xs ${
                isMe ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
              }`}>
                <p className="text-xs font-bold opacity-70">{msg.senderName}</p>
                <p>{msg.text}</p>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      <MessageInput chatId={chatId} />
    </div>
  );
}