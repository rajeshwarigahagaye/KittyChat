"use client";

import { useState } from "react";
import { sendMessageAction } from "../../../app/action/Chat-action";
import { useToast } from "../../components/ToastProvider";
import { logClientError } from "../../utils/errorHandling";

export default function MessageInput({ chatId }) {
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsSending(true);

    try {
      await sendMessageAction(chatId, text.trim());
      setText("");
      showToast("Message sent.", "success");
    } catch (err) {
      logClientError("DIRECT_MESSAGE_SEND_FAILED", err);
      showToast("Message could not be sent. Please try again.", "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="p-4 border-t flex gap-2">
        <input
          className="flex-1 min-w-0 border rounded-full px-4 py-2 focus:outline-none"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Write a message"
          disabled={isSending}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded-full" disabled={isSending || !text.trim()}>
          {isSending ? "Sending..." : "Send"}
        </button>
      </form>
    </>
  );
}