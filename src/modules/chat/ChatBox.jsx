"use client";
import { useEffect, useState } from "react";
import { pusherClient } from "@/lib/pusher"; // Ensure this file exists
import axios from "axios";
import { logClientError } from "../../utils/errorHandling";

export default function ChatBox({ conversationId, initialMessages = [] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [value, setValue] = useState("");

  useEffect(() => {
    if (!conversationId) return;

    // Subscribe to the conversation channel
    pusherClient.subscribe(conversationId);

    // Listen for the 'new-message' event
    pusherClient.bind("new-message", (newMessage) => {
      // Check if message already exists to avoid duplicates
      setMessages((current) => {
        if (current.find((m) => m.id === newMessage.id)) return current;
        return [...current, newMessage];
      });
    });

    return () => {
      pusherClient.unsubscribe(conversationId);
      pusherClient.unbind("new-message");
    };
  }, [conversationId]);

  const sendMessage = async () => {
    if (!value.trim()) return;

    try {
      await axios.post("/api/messages", { 
        text: value, 
        conversationId 
      });
      setValue("");
    } catch (error) {
      logClientError("CHAT_MESSAGE_SEND_FAILED", error);
    }
  };

  return (
    <div className="flex flex-col h-[500px] border rounded-lg bg-white">
      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className="p-2 bg-gray-50 rounded shadow-sm">
            <span className="font-bold text-blue-600">{msg.sender?.username || "User"}: </span>
            <span>{msg.body}</span>
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t flex gap-2">
        <input 
          className="border p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
          value={value} 
          aria-label="Type a message"
          onChange={(e) => setValue(e.target.value)} 
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button 
          onClick={sendMessage} 
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}