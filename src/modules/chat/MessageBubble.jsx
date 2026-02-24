import { Check, CheckCheck } from "lucide-react";

export default function MessageBubble({ msg, isMe }) {
  const formatTime = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return '';
    }
  };

  return (
    <div 
      className={`flex flex-col ${isMe ? "items-end" : "items-start"} mb-4`}
      role="article"
      aria-label={`Message from ${isMe ? 'you' : 'other user'}`}
    >
      <div className={`flex gap-2 ${isMe ? "flex-row-reverse" : "flex-row"} items-end`}>
        <img 
          src={msg.userImage || '/default-avatar.png'} 
          className="w-8 h-8 rounded-full object-cover flex-shrink-0" 
          alt={isMe ? 'Your avatar' : 'User avatar'}
          onError={(e) => {
            e.target.src = '/default-avatar.png';
          }}
        />
        <div className={`px-4 py-2 rounded-2xl max-w-xs break-words shadow-sm ${
          isMe 
            ? "bg-blue-600 text-white rounded-br-sm" 
            : "bg-gray-200 dark:bg-zinc-800 dark:text-white rounded-bl-sm"
        }`}>
          {msg.text}
        </div>
      </div>
      <div className={`flex items-center gap-1 mt-1 text-[10px] text-gray-400 ${isMe ? 'mr-10' : 'ml-10'}`}>
        <time dateTime={msg.createdAt}>
          {formatTime(msg.createdAt)}
        </time>
        {isMe && (
          msg.read 
            ? <CheckCheck size={12} className="text-purple-400" aria-label="Read" /> 
            : <Check size={12} aria-label="Sent" />
        )}
      </div>
    </div>
  );
}