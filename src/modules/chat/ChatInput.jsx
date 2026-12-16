"use client";
import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useToast } from '../../components/ToastProvider';
import { logClientError } from '../../utils/errorHandling';

export default function ChatInput({ onSendMessage, onTyping }) {
  const { showToast } = useToast();
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '0px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 150) + 'px';
    }
  }, [text]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const message = text.trim();
    if (!message || isSending) return;

    setIsSending(true);
    try {
      const sent = await onSendMessage(message);
      if (sent !== false) setText('');
    } catch (error) {
      logClientError('CHAT_INPUT_SEND_FAILED', error);
      showToast("Your message couldn't be sent. Please try again.", 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="chat-composer-wrap">
      <form className="chat-composer" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onTyping?.();
          }}
          onKeyDown={handleKeyDown}
          aria-label="Message"
          placeholder="Write a message..."
          className="custom-scrollbar"
          rows={1}
          disabled={isSending}
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!text.trim() || isSending}
          className="chat-send-button"
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      <p className="chat-composer-hint">
        Press Enter to send, Shift + Enter for new line
      </p>
    </div>
  );
}
