"use client";

import { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher";
import { sendMessageAction } from "../app/action/Chat-action";
import { useUser } from "@clerk/nextjs";
import MessageBubble from "../src/modules/chat/MessageBubble";
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function ChatBox({ conversationId, initialMessages = [] }) {
  const { user } = useUser();
  const [messages, setMessages] = useState(initialMessages);
  const [value, setValue] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!conversationId) return;

    const channelName = `private-chat-${conversationId}`;
    const channel = pusherClient.subscribe(channelName);
    channel.bind("new-message", (newMessage) => {
      setMessages((current) => {
        if (current.some((message) => message.id === newMessage.id)) return current;
        return [...current, newMessage];
      });
    });

    return () => {
      channel.unbind("new-message");
      pusherClient.unsubscribe(channelName);
    };
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return undefined;
    const controller = new AbortController();
    const refreshMessages = async () => {
      try {
        const latestMessage = messages[messages.length - 1];
        const after = latestMessage?.createdAt
          ? `?after=${encodeURIComponent(latestMessage.createdAt)}`
          : "";
        const response = await apiFetch(`/api/conversations/${conversationId}/messages${after}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Messages could not be refreshed.");
        setMessages((current) => {
          const knownIds = new Set(current.map((message) => message.id));
          const unseen = data.messages.filter((message) => !knownIds.has(message.id));
          return unseen.length ? [...current, ...unseen] : current;
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          logClientError("CONVERSATION_REFRESH_FAILED", error);
        }
      }
    };

    const intervalId = setInterval(refreshMessages, 5000);
    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, [conversationId, messages]);

  const sendMessage = async () => {
    const message = value.trim();
    if (!message || isSending) return;

    setIsSending(true);
    setErrorMessage("");
    setDeliveryMessage("");
    try {
      const result = await sendMessageAction(conversationId, message);
      if (result.message) {
        setMessages((current) => current.some((existing) => existing.id === result.message.id)
          ? current
          : [...current, result.message]);
      }
      if (!result.realtime) setDeliveryMessage("Message saved. Live updates will resume when the connection is available.");
      setValue("");
    } catch (error) {
      logClientError("DIRECT_MESSAGE_SEND_FAILED", error);
      setErrorMessage("Message could not be sent. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="conversation-chat">
      <div className="conversation-message-list" role="log" aria-label="Conversation messages" aria-live="polite">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            msg={{
              ...message,
              text: message.text || message.body,
              userImage: message.userImage || message.sender?.imageUrl,
            }}
            isMe={message.userId === user?.id || message.senderId === user?.id}
          />
        ))}
      </div>

      {errorMessage && <p className="conversation-error" role="alert">{errorMessage}</p>}
      {deliveryMessage && <p className="conversation-delivery-status" role="status">{deliveryMessage}</p>}
      <form
        className="conversation-composer"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <input
          className="conversation-input"
          value={value}
          aria-label="Type a message"
          onChange={(event) => setValue(event.target.value)}
          disabled={isSending}
          placeholder="Write a message..."
        />
        <button
          type="submit"
          disabled={isSending || !value.trim()}
          className="conversation-send-button"
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
