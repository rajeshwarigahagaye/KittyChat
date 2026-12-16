"use client";

import { useState, useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { pusherClient } from "@/lib/pusher";
import { MessageCircle } from "lucide-react";
import MessageBubble from "../../src/modules/chat/MessageBubble";
import ChatInput from "../../src/modules/chat/ChatInput";
import MessageSidebar from "../../src/modules/chat/MessageSidebar";
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function CommunityChat() {
  const { user, isLoaded } = useUser();
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (!isLoaded) return undefined;
    let channel;
    try {
      channel = pusherClient.subscribe("chat-room");
      channel.bind("new-message", (data) => {
        setMessages((current) => current.some((message) => message.id === data.id) ? current : [...current, data]);
      });
      channel.bind("user-typing", () => {
        setIsTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
      });
    } catch (connectionError) {
      logClientError("COMMUNITY_CHAT_CONNECTION_FAILED", connectionError);
      setError("Failed to connect to chat. Please refresh the page.");
    }

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (channel) {
        channel.unbind("new-message");
        channel.unbind("user-typing");
        pusherClient.unsubscribe("chat-room");
      }
    };
  }, [isLoaded]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (text) => {
    if (!user) return false;
    setError(null);
    const newMessage = {
      id: Date.now(),
      text,
      userId: user.id,
      userImage: user.imageUrl,
      senderName: user.fullName || user.username || "Kitty member",
      createdAt: new Date().toISOString(),
    };
    setMessages((current) => [...current, newMessage]);
    try {
      const response = await apiFetch("/api/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMessage),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to send message.");
      return true;
    } catch (sendError) {
      logClientError("COMMUNITY_MESSAGE_SEND_FAILED", sendError);
      setMessages((current) => current.filter((message) => message.id !== newMessage.id));
      setError("Failed to send message. Please try again.");
      return false;
    }
  };

  const handleTyping = async () => {
    try {
      await apiFetch("/api/typing", { method: "POST" });
    } catch (typingError) {
      logClientError("CHAT_TYPING_FAILED", typingError);
    }
  };

  if (!isLoaded) return <div className="message-page message-page-loading" role="status">Loading your messages…</div>;
  if (!user) return <div className="message-page message-page-loading">Please sign in to use chat.</div>;

  return (
    <section className="message-page">
      <div className="message-layout">
        <MessageSidebar />
        <div className="message-window">
          {error && <div className="message-error" role="alert">{error}</div>}
          <header className="message-window-header">
            <img src={user.imageUrl || "/cat_Logo.jpeg"} alt="" />
            <div><div className="message-window-title">Kitty community</div><div className="message-window-status">Community chat</div></div>
          </header>
          <div className="message-scroll-area custom-scrollbar" role="log" aria-label="Community chat messages" aria-live="polite">
            {messages.length === 0 ? (
              <div className="message-empty-state">
                <span className="message-empty-state-icon"><MessageCircle size={23} aria-hidden="true" /></span>
                <h2>Your community chat is ready</h2>
                <p>Say hello to the Kitty community. Your messages will appear here.</p>
              </div>
            ) : messages.map((message) => <MessageBubble key={message.id} msg={message} isMe={message.userId === user.id} />)}
            {isTyping && <div className="chat-typing" role="status" aria-label="Someone is typing"><span /><span /><span /></div>}
            <div ref={scrollRef} />
          </div>
          <ChatInput onSendMessage={handleSend} onTyping={handleTyping} />
        </div>
      </div>
    </section>
  );
}
