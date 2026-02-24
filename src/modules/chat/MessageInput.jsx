"use client";

import { useState } from "react";
import { sendMessageAction } from "../../../app/action/Chat-action";

export default function MessageInput({ chatId }) {
  const [text, setText] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const messageContent = text;
    setText(""); // Clear input immediately for UX

    try {
      await sendMessageAction(chatId, messageContent);
    } catch (err) {
      console.error("Message failed to send", err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t flex gap-2">
      <input
        className="flex-1 border rounded-full px-4 py-2 focus:outline-none"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message..."
      />
      <button className="bg-blue-600 text-white px-4 py-2 rounded-full">
        Send
      </button>
    </form>
  );
}