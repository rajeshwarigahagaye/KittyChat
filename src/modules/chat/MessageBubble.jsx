import { Check, CheckCheck } from "lucide-react";

export default function MessageBubble({ msg, isMe }) {
  const formatTime = (timestamp) => {
    try {
      return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  return (
    <article
      className={`chat-message${isMe ? " is-mine" : ""}`}
      role="article"
      aria-label={`Message from ${isMe ? "you" : "other user"}`}
    >
      <div className="chat-message-row">
        <img
          src={msg.userImage || "/cat_Logo.jpeg"}
          className="chat-message-avatar"
          alt={isMe ? "Your avatar" : "User avatar"}
          onError={(e) => {
            e.target.src = "/cat_Logo.jpeg";
          }}
        />
        <div className="chat-message-content">
          <div className="chat-message-text">{msg.text}</div>
        </div>
      </div>
      <div className="chat-message-meta">
        <time dateTime={msg.createdAt || undefined}>
          {msg.createdAt ? formatTime(msg.createdAt) : ""}
        </time>
        {isMe && (
          msg.read
            ? <CheckCheck size={13} aria-label="Read" />
            : <Check size={13} aria-label="Sent" />
        )}
      </div>
    </article>
  );
}