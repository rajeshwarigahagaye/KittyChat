"use client";
import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { pusherClient } from '@/lib/pusher';
import ChatInput from './ChatInput';
import ChatHeader from './ChatHeader';
import MessageBubble from './MessageBubble';
import { apiFetch } from "@/utils/apiFetch";
import { useToast } from "@/components/ToastProvider";
import { friendlyErrorMessage, logClientError } from "@/utils/errorHandling";

export default function ChatMain() {
  const { user } = useUser();
  const { showToast } = useToast();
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
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text) => {
    try {
      const msgResponse = await apiFetch('/api/send-message', {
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
      }, { notify: false });

      if (!msgResponse.ok) {
        const error = Object.assign(new Error("Your message couldn't be sent."), {
          status: msgResponse.status,
        });
        throw error;
      }

      try {
        const notificationResponse = await apiFetch('/api/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'New Chat Message',
            message: text.substring(0, 30) + (text.length > 30 ? '...' : ''),
          }),
        }, { notify: false });
        if (!notificationResponse.ok) {
          logClientError('CHAT_NOTIFICATION_FAILED', new Error('Notification request failed.'), {
            status: notificationResponse.status,
          });
        }
      } catch (error) {
        logClientError('CHAT_NOTIFICATION_FAILED', error);
      }
      return true;
    } catch (error) {
      logClientError('CHAT_MESSAGE_FAILED', error);
      showToast(friendlyErrorMessage(error, "Your message couldn't be sent. Tap to retry."), 'error');
      return false;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950">
      <ChatHeader name="Global Chat" />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} isMe={m.userId === user?.id} />
        ))}
        <div ref={scrollRef} />
      </div>
      <ChatInput onSendMessage={handleSend} />
    </div>
  );
}
