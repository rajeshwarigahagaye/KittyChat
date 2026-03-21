"use client";
import { useState, useRef, useEffect } from 'react';
import { Smile, Send, Paperclip } from 'lucide-react';

export default function ChatInput({ onSendMessage, onTyping }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '0px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 150) + 'px';
    }
  }, [text]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-4 bg-[#121212] border-t border-gray-800">
      <div className="flex items-end gap-2 bg-[#262626] rounded-2xl px-4 py-2 border border-transparent focus-within:border-gray-700 transition-all">
        <div className="flex gap-3 pb-2 text-gray-400">
          <Smile className="w-5 h-5 cursor-pointer hover:text-[#7404a3]" />
          <Paperclip className="w-5 h-5 cursor-pointer hover:text-[#7404a3]" />
        </div>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onTyping?.();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 resize-none py-2 text-sm max-h-[150px] custom-scrollbar"
          rows={1}
        />
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className={`pb-1 transition-all ${text.trim() ? 'text-[#7404a3] scale-110' : 'text-gray-600 opacity-50'}`}
        >
          <Send className="w-6 h-6 fill-current" />
        </button>
      </div>
      <p className="text-[10px] text-gray-500 mt-2 text-center">
        Press Enter to send, Shift + Enter for new line
      </p>
    </div>
  );
}
