"use client";
import { useState } from 'react';
import { Smile, Send,Paperclip, Image as ImageIcon } from 'lucide-react';

export default function ChatInput({ onSendMessage, onTyping }) {
  const [input, setInput] = useState("");
  const textareaRef = useRef(null);
  const [showEmoji, setShowEmoji] = useState(false);

  // Auto-resize logic: resets height then sets it based on scrollHeight
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '0px';
      const scrollHeight = textareaRef.current.scrollHeight;
      // Cap the height at 150px so it doesn't take over the whole screen
      textareaRef.current.style.height = Math.min(scrollHeight, 150) + 'px';
    }
  }, [text]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput("");
    setShowEmoji(false);
  };

  const handleKeyDown = (e) => {
    // Send message on Enter, but allow Shift+Enter for new lines
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    // <form onSubmit={handleSubmit} className="display-flex p-4 bg-white  dark:bg-zinc-900 border-t dark:border-zinc-800 flex gap-2 relative">
    //   <button 
    //     type="button" 
    //     onClick={() => setShowEmoji(!showEmoji)}
    //     className=" hover:opacity-70 transition-opacity h-11 w-11 "
    //     aria-label="Toggle emoji picker"
    //   >
    //     <Smile className="text-gray-500 text-center" />
    //   </button>
    //   <input 
    //     value={input} 
    //     onChange={(e) => { 
    //       setInput(e.target.value); 
    //       handleTyping(); 
    //     }} 
    //     className="flex-1 bg-gray-100 dark:bg-zinc-800 p-2 rounded-full outline-none dark:text-black px-4 text-black"
    //     placeholder="Type a message..."
    //     aria-label="Message input"
    //   />
    //   <button 
    //     type="submit" 
    //     className=" text-center bg-purple-600 p-2 h-13 w-14 rounded-full text-white hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed "
    //     disabled={!input.trim()}
    //     aria-label="Send message"
    //   >
    //     <Send size={20}/>
    //   </button>
    // </form>
<div className="p-4 bg-[#121212] border-t border-gray-800">
      <div className="flex items-end gap-2 bg-[#262626] rounded-2xl px-4 py-2 border border-transparent focus-within:border-gray-700 transition-all">
        
        {/* Attachment Icons */}
        <div className="flex gap-3 pb-2 text-gray-400">
          <Smile className="w-5 h-5 cursor-pointer hover:text-[#7404a3]" />
          <Paperclip className="w-5 h-5 cursor-pointer hover:text-[#7404a3]" />
        </div>

        {/* Dynamic Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-500 resize-none py-2 text-sm max-h-[150px] custom-scrollbar"
          rows={1}
        />

        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={!text.trim()}
          className={`pb-1 transition-all ${
            text.trim() ? 'text-[#7404a3] scale-110' : 'text-gray-600 opacity-50'
          }`}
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