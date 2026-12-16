"use client";
import { useState, useEffect, useRef } from 'react';
import { useUser } from '@clerk/nextjs';
import { pusherClient } from '@/lib/pusher';
import MessageBubble from '../../src/modules/chat/MessageBubble';
import MessageInput from '../../src/modules/chat/MessageInput';
import MessageSidebar from '../../src/modules/chat/MessageSidebar';
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function Message() {
  const { user, isLoaded } = useUser();
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      const channel = pusherClient.subscribe('chat-room');
      
      channel.bind('new-message', (data) => {
        setMessages(prev => {
          // Prevent duplicate messages
          if (prev.some(msg => msg.id === data.id)) return prev;
          return [...prev, data];
        });

        // Update conversations list
        setConversations(prev => {
          const existingIdx = prev.findIndex(c => c.userId === data.userId);
          const updatedChat = {
            id: data.userId,
            name: data.senderName || 'User',
            msg: data.text,
            time: 'Just now',
            active: true,
            imageUrl: data.userImage
          };

          if (existingIdx > -1) {
            const newlist = [...prev];
            newlist.splice(existingIdx, 1);
            return [updatedChat, ...newlist];
          }
          return [updatedChat, ...prev];
        });
      });

      channel.bind('user-typing', () => {
        setIsTyping(true);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
      });

      return () => {
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        pusherClient.unsubscribe('chat-room');
      };
    } catch (err) {
      setError('Failed to connect to chat. Please refresh the page.');
      logClientError('COMMUNITY_CHAT_CONNECTION_FAILED', err);
    }
  }, [isLoaded]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text) => {
    if (!user) return;

    const newMsg = { 
      id: Date.now(), 
      text, 
      userId: user.id, 
      userImage: user.imageUrl, 
      createdAt: new Date().toISOString() 
    };

    // Optimistic update
    setMessages(prev => [...prev, newMsg]);

    try {
      const response = await apiFetch('/api/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsg)
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }
    } catch (err) {
      logClientError('COMMUNITY_MESSAGE_SEND_FAILED', err);
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== newMsg.id));
      setError('Failed to send message. Please try again.');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleTyping = async () => {
    try {
      await apiFetch('/api/typing', { method: 'POST' });
    } catch (err) {
      logClientError('CHAT_TYPING_FAILED', err);
    }
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-zinc-950">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className=" m-6 flex items-center justify-center h-screen bg-white dark:bg-zinc-950">
        <div className="text-gray-500">Please sign in to use chat</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#121212] overflow-hidden">
      
      {/* 1. SIDEBAR COMPONENT */}
      <MessageSidebar />

      {/* 2. CHAT WINDOW (Main Content) */}
      <div className="flex flex-col flex-1 min-w-0 bg-[#121212]">
        {error && (
          <div className="bg-red-500 text-white px-4 py-2 text-sm text-center">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="h-16 border-b border-gray-800 flex items-center px-6">
           <span className="font-bold text-white">Chat Room</span>
        </div>

        {/* Messages Display Area */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500 text-center">
              {conversations.length === 0 
                ? "No active chats. Start a conversation to begin messaging!"
                : "No messages yet. Start the conversation!"
              }
            </div>
          ) : (
            messages.map(m => (
              <MessageBubble 
                key={m.id} 
                msg={m} 
                isMe={m.userId === user?.id} 
              />
            ))
          )}
          {isTyping && (
            <div className="text-xs italic text-[#7404a3] ml-2">
              Someone is typing...
            </div>
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input Area - Only show if there are active conversations */}
        {conversations.length > 0 && (
          <div className="p-4 bg-[#121212]">
             <MessageInput onSendMessage={handleSend} onTyping={handleTyping} />
          </div>
        )}
      </div>
    </div>

  );
}