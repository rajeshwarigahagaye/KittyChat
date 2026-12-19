"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import EmojiPicker from "emoji-picker-react";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Smile,
  UserRoundPlus,
  Video,
  X,
} from "lucide-react";
import { pusherClient } from "@/lib/pusher";
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";
import { useToast } from "../src/components/ToastProvider";

const FALLBACK_AVATAR = "/cat_Logo.jpeg";
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
]);
const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

function displayName(user) {
  return user?.username || user?.firstName || "Kitty member";
}

function formatConversationTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  return date.toDateString() === today.toDateString()
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatMessageTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatMessageDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}

function PawIllustration() {
  return (
    <svg className="kitty-empty-paw" viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="43" rx="17" ry="13" />
      <ellipse cx="12" cy="27" rx="7" ry="10" transform="rotate(-24 12 27)" />
      <ellipse cx="26" cy="15" rx="7" ry="10" transform="rotate(-8 26 15)" />
      <ellipse cx="41" cy="15" rx="7" ry="10" transform="rotate(8 41 15)" />
      <ellipse cx="54" cy="27" rx="7" ry="10" transform="rotate(24 54 27)" />
    </svg>
  );
}

export default function MessageCenter() {
  const { user, isLoaded } = useUser();
  const { showToast } = useToast();
  const pathname = usePathname();
  const router = useRouter();
  const selectedConversationId = pathname.startsWith("/chat/")
    ? pathname.slice("/chat/".length).split("/")[0]
    : null;
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [search, setSearch] = useState("");
  const [recipientSearch, setRecipientSearch] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [filter, setFilter] = useState("all");
  const [isComposing, setIsComposing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSearchingRecipients, setIsSearchingRecipients] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [typingUser, setTypingUser] = useState(false);
  const [error, setError] = useState("");
  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState(null);
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const lastTypingSentRef = useRef(0);
  const selectedConversation = conversations.find(({ id }) => id === selectedConversationId);
  const selectedUser = selectedConversation?.user;
  const onlineSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds]);

  useEffect(() => {
    const textarea = messageInputRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }, [messageText]);

  const loadConversations = useCallback(async (signal) => {
    try {
      const ensureResponse = await apiFetch("/api/user/ensure", { signal });
      if (!ensureResponse.ok) throw new Error("Your Kitty profile could not be loaded.");
      const response = await apiFetch("/api/conversations", { signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Your conversations could not be loaded.");
      setConversations(Array.isArray(data.conversations) ? data.conversations : []);
      setError("");
    } catch (loadError) {
      if (loadError.name !== "AbortError") {
        logClientError("CONVERSATIONS_LOAD_FAILED", loadError);
        setError(loadError instanceof Error ? loadError.message : "Your conversations could not be loaded.");
      }
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return undefined;
    if (!user) {
      setIsLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    loadConversations(controller.signal);
    return () => controller.abort();
  }, [isLoaded, loadConversations, user]);

  useEffect(() => {
    if (!isLoaded || !user) return undefined;
    const channelName = "presence-online";
    const channel = pusherClient.subscribe(channelName);
    const updateMembers = (members) => {
      const ids = [];
      members.each((member) => ids.push(member.id));
      setOnlineUserIds(ids);
    };
    const handleMemberAdded = (member) => {
      setOnlineUserIds((current) => current.includes(member.id) ? current : [...current, member.id]);
    };
    const handleMemberRemoved = (member) => {
      setOnlineUserIds((current) => current.filter((id) => id !== member.id));
    };

    channel.bind("pusher:subscription_succeeded", updateMembers);
    channel.bind("pusher:member_added", handleMemberAdded);
    channel.bind("pusher:member_removed", handleMemberRemoved);
    return () => {
      channel.unbind("pusher:subscription_succeeded", updateMembers);
      channel.unbind("pusher:member_added", handleMemberAdded);
      channel.unbind("pusher:member_removed", handleMemberRemoved);
      pusherClient.unsubscribe(channelName);
    };
  }, [isLoaded, user]);

  useEffect(() => {
    if (!isComposing || recipientSearch.trim().length < 2) {
      setRecipients([]);
      setIsSearchingRecipients(false);
      return undefined;
    }
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setIsSearchingRecipients(true);
      try {
        const response = await apiFetch(
          `/api/users?query=${encodeURIComponent(recipientSearch.trim())}`,
          { signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "People search is unavailable.");
        setRecipients(Array.isArray(data) ? data : []);
      } catch (searchError) {
        if (searchError.name !== "AbortError") {
          logClientError("MESSAGE_RECIPIENT_SEARCH_FAILED", searchError);
          setError(searchError instanceof Error ? searchError.message : "People search is unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) setIsSearchingRecipients(false);
      }
    }, 250);
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [isComposing, recipientSearch]);

  const refreshMessages = useCallback(async (signal) => {
    if (!selectedConversationId) {
      setMessages([]);
      setIsLoadingMessages(false);
      return;
    }
    try {
      const response = await apiFetch(
        `/api/conversations/${selectedConversationId}/messages`,
        { signal }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Messages could not be loaded.");
      if (!signal?.aborted) {
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      }
      if (user && !signal?.aborted) {
        const readResponse = await apiFetch(`/api/conversations/${selectedConversationId}/read`, {
          method: "POST",
          signal,
        });
        const readData = await readResponse.json();
        if (!readResponse.ok) throw new Error(readData.error || "Read status could not be updated.");
        loadConversations(signal);
      }
    } catch (messageError) {
      if (messageError.name !== "AbortError") {
        logClientError("CONVERSATION_MESSAGES_LOAD_FAILED", messageError);
        setError(messageError instanceof Error ? messageError.message : "Messages could not be loaded.");
      }
    } finally {
      if (!signal?.aborted) setIsLoadingMessages(false);
    }
  }, [loadConversations, selectedConversationId, user]);

  useEffect(() => {
    const controller = new AbortController();
    setMessages([]);
    setTypingUser(false);
    if (selectedConversationId) setIsLoadingMessages(true);
    refreshMessages(controller.signal);
    return () => {
      controller.abort();
      clearTimeout(typingTimerRef.current);
    };
  }, [refreshMessages, selectedConversationId]);

  useEffect(() => {
    if (!selectedConversationId) return undefined;
    const channelName = `private-chat-${selectedConversationId}`;
    const channel = pusherClient.subscribe(channelName);
    const controller = new AbortController();
    const handleNewMessage = () => refreshMessages(controller.signal);
    const handleTyping = (payload) => {
      if (payload.userId === user?.id) return;
      setTypingUser(true);
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTypingUser(false), 2400);
    };
    channel.bind("new-message", handleNewMessage);
    channel.bind("user-typing", handleTyping);
    const intervalId = setInterval(() => refreshMessages(controller.signal), 7000);
    return () => {
      controller.abort();
      clearInterval(intervalId);
      channel.unbind("new-message", handleNewMessage);
      channel.unbind("user-typing", handleTyping);
      pusherClient.unsubscribe(channelName);
      clearTimeout(typingTimerRef.current);
    };
  }, [refreshMessages, selectedConversationId, user?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typingUser]);

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return conversations.filter((conversation) => {
      const name = displayName(conversation.user).toLocaleLowerCase();
      const lastMessage = (conversation.lastMessage?.body || "").toLocaleLowerCase();
      const matchesSearch = !query || name.includes(query) || lastMessage.includes(query);
      const isOnline = onlineSet.has(conversation.user?.id);
      const matchesFilter = filter === "all"
        || (filter === "unread" && conversation.unreadCount > 0)
        || (filter === "online" && isOnline);
      return matchesSearch && matchesFilter;
    });
  }, [conversations, filter, onlineSet, search]);

  const unreadTotal = conversations.reduce((total, conversation) => total + (conversation.unreadCount || 0), 0);
  const onlineTotal = conversations.filter((conversation) => onlineSet.has(conversation.user?.id)).length;

  const startConversation = async (targetUserId) => {
    setError("");
    try {
      const response = await apiFetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start this conversation.");
      if (!data.id) throw new Error("The new conversation did not return an ID.");
      setIsComposing(false);
      setRecipientSearch("");
      await loadConversations();
      router.push(`/chat/${data.id}`);
    } catch (startError) {
      logClientError("CONVERSATION_START_FAILED", startError);
      setError(startError instanceof Error ? startError.message : "Could not start this conversation.");
    }
  };

  const sendTyping = () => {
    if (!selectedConversationId || Date.now() - lastTypingSentRef.current < 1200) return;
    lastTypingSentRef.current = Date.now();
    apiFetch(`/api/conversations/${selectedConversationId}/typing`, { method: "POST" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Typing status could not be sent.");
      })
      .catch((typingError) => logClientError("CONVERSATION_TYPING_SEND_FAILED", typingError));
  };

  const chooseAttachment = (file) => {
    if (!file) return;
    if (!ALLOWED_ATTACHMENT_TYPES.has(file.type) || file.size === 0 || file.size > MAX_ATTACHMENT_BYTES) {
      showToast("Choose an image, PDF, or text file smaller than 2 MB.", "error");
      return;
    }
    setAttachment(file);
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const body = messageText.trim();
    if ((!body && !attachment) || isSending || !selectedConversationId) return;
    setIsSending(true);
    setError("");
    try {
      let response;
      if (attachment) {
        const formData = new FormData();
        formData.set("body", body);
        formData.set("attachment", attachment);
        response = await apiFetch(`/api/conversations/${selectedConversationId}/messages`, {
          method: "POST",
          body: formData,
        });
      } else {
        response = await apiFetch(`/api/conversations/${selectedConversationId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body }),
        });
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Your message could not be sent.");
      setMessages((current) => current.some((message) => message.id === data.message.id)
        ? current
        : [...current, data.message]);
      setMessageText("");
      setAttachment(null);
      setIsEmojiPickerOpen(false);
      await loadConversations();
      if (!data.realtime) {
        showToast("Message saved. Live updates will resume when the connection is available.", "info");
      }
    } catch (sendError) {
      logClientError("DIRECT_MESSAGE_SEND_FAILED", sendError);
      setError(sendError instanceof Error ? sendError.message : "Your message could not be sent.");
    } finally {
      setIsSending(false);
    }
  };

  const insertEmoji = (emojiData) => {
    setMessageText((current) => `${current}${emojiData.emoji}`);
    setIsEmojiPickerOpen(false);
  };

  const showCallUnavailable = (kind) => {
    showToast(`${kind} calls aren't available in Kitty chat yet.`, "info");
  };

  return (
    <main className={`kitty-messages${selectedConversationId ? " has-chat" : ""}`}>
      <aside className="kitty-conversations" aria-label="Conversations">
        <div className="kitty-inbox-heading">
          <div>
            <p className="kitty-eyebrow">YOUR LITTLE CORNER</p>
            <h1>Messages <span aria-hidden="true">♡</span></h1>
          </div>
          <button
            type="button"
            className="kitty-new-message"
            onClick={() => {
              setIsComposing((open) => !open);
              setRecipientSearch("");
              setError("");
            }}
            aria-label={isComposing ? "Close new message" : "Start a new message"}
            title={isComposing ? "Close new message" : "New message"}
          >
            {isComposing ? <X size={19} /> : <Plus size={20} />}
          </button>
        </div>

        {isComposing ? (
          <div className="kitty-recipient-search">
            <label htmlFor="kitty-recipient-input"><UserRoundPlus size={16} /> Find a friend</label>
            <div className="kitty-search-box">
              <Search size={17} aria-hidden="true" />
              <input
                id="kitty-recipient-input"
                type="search"
                autoFocus
                minLength={2}
                placeholder="Search people..."
                value={recipientSearch}
                onChange={(event) => setRecipientSearch(event.target.value)}
              />
            </div>
            {isSearchingRecipients && <p className="kitty-hint" role="status">Finding your friend…</p>}
            {!isSearchingRecipients && recipientSearch.trim().length >= 2 && recipients.length === 0 && (
              <p className="kitty-hint">No people found. Try another name.</p>
            )}
            <div className="kitty-recipient-list">
              {recipients.map((person) => (
                <button type="button" key={person.id} onClick={() => startConversation(person.id)}>
                  <img src={person.imageUrl || FALLBACK_AVATAR} alt="" />
                  <span>{displayName(person)}</span>
                  <MessageCircle size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <label className="kitty-search-box">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search conversations"
                placeholder="Search conversations..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={15} />
                </button>
              )}
            </label>
            <div className="kitty-filter-tabs" role="group" aria-label="Filter conversations">
              <button type="button" className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>
                All <span>{conversations.length}</span>
              </button>
              <button type="button" className={filter === "unread" ? "is-active" : ""} onClick={() => setFilter("unread")}>
                Unread {unreadTotal > 0 && <span>{unreadTotal}</span>}
              </button>
              <button type="button" className={filter === "online" ? "is-active" : ""} onClick={() => setFilter("online")}>
                Online <span className="kitty-online-count">{onlineTotal}</span>
              </button>
            </div>
          </>
        )}

        {error && <p className="kitty-error" role="alert">{error}</p>}
        {!isLoaded || isLoading ? (
          <div className="kitty-list-state" role="status">Loading your conversations…</div>
        ) : !user ? (
          <div className="kitty-list-state">
            <p>Sign in to find your messages.</p>
            <Link href="/sign-in">Sign in</Link>
          </div>
        ) : isComposing ? null : conversations.length === 0 ? (
          <div className="kitty-list-state">
            <span className="kitty-state-icon"><MessageCircle size={20} /></span>
            <strong>No chats just yet</strong>
            <p>Find a friend and say hello.</p>
            <button type="button" onClick={() => setIsComposing(true)}>Start a chat</button>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="kitty-list-state">
            <strong>{filter === "unread" ? "All caught up!" : "No conversations found"}</strong>
            <p>{filter === "online" ? "Your friends will appear here when they're online." : "Try a different search or filter."}</p>
          </div>
        ) : (
          <div className="kitty-conversation-list">
            {filteredConversations.map((conversation) => {
              const isOnline = onlineSet.has(conversation.user?.id);
              const isSelected = conversation.id === selectedConversationId;
              return (
                <button
                  type="button"
                  className={`kitty-conversation${isSelected ? " is-selected" : ""}`}
                  key={conversation.id}
                  onClick={() => router.push(`/chat/${conversation.id}`)}
                  aria-current={isSelected ? "page" : undefined}
                >
                  <span className="kitty-avatar-wrap">
                    <img src={conversation.user?.imageUrl || FALLBACK_AVATAR} alt="" />
                    <span className={`kitty-status-dot${isOnline ? " is-online" : ""}`} />
                  </span>
                  <span className="kitty-conversation-copy">
                    <span className="kitty-conversation-title">
                      <strong>{displayName(conversation.user)}</strong>
                      <time>{formatConversationTime(conversation.lastMessage?.createdAt || conversation.updatedAt)}</time>
                    </span>
                    <span className="kitty-conversation-preview">
                      {conversation.lastMessage?.body || (conversation.lastMessage ? "Attachment" : "Start a conversation")}
                    </span>
                  </span>
                  {conversation.unreadCount > 0 && (
                    <span className="kitty-unread-badge" aria-label={`${conversation.unreadCount} unread messages`}>
                      {conversation.unreadCount > 9 ? "9+" : conversation.unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </aside>

      <section className="kitty-chat-panel" aria-label="Chat">
        {selectedConversationId && selectedUser ? (
          <>
            <header className="kitty-chat-header">
              <button
                type="button"
                className="kitty-back-button"
                onClick={() => router.push("/message")}
                aria-label="Back to conversations"
              >
                <ArrowLeft size={19} />
              </button>
              <span className="kitty-header-avatar">
                <img src={selectedUser.imageUrl || FALLBACK_AVATAR} alt="" />
                <span className={`kitty-status-dot${onlineSet.has(selectedUser.id) ? " is-online" : ""}`} />
              </span>
              <div className="kitty-chat-user">
                <h2>{displayName(selectedUser)}</h2>
                <p className={onlineSet.has(selectedUser.id) ? "is-online" : ""}>
                  {onlineSet.has(selectedUser.id) ? "Online now" : "Away for now"}
                </p>
              </div>
              <div className="kitty-chat-actions">
                <button type="button" onClick={() => showCallUnavailable("Voice")} aria-label="Voice call" title="Voice call">
                  <Phone size={19} />
                </button>
                <button type="button" onClick={() => showCallUnavailable("Video")} aria-label="Video call" title="Video call">
                  <Video size={20} />
                </button>
                <button type="button" onClick={() => showToast("More chat options are coming soon.", "info")} aria-label="More options" title="More options">
                  <MoreHorizontal size={21} />
                </button>
              </div>
            </header>

            {selectedUser.bio && <div className="kitty-profile-note">{selectedUser.bio}</div>}
            {error && <p className="kitty-chat-error" role="alert">{error}</p>}
            <div className="kitty-message-scroll" role="log" aria-label="Conversation messages" aria-live="polite">
              {isLoadingMessages && messages.length === 0 ? (
                <div className="kitty-chat-loading" role="status">Loading messages…</div>
              ) : messages.length === 0 ? (
                <div className="kitty-first-message">
                  <span className="kitty-state-icon"><MessageCircle size={22} /></span>
                  <h3>Say hi to {displayName(selectedUser)}!</h3>
                  <p>Your next favorite conversation starts with one little message.</p>
                </div>
              ) : messages.map((message, index) => {
                const isMine = message.senderId === user?.id || message.userId === user?.id;
                const previousMessage = messages[index - 1];
                const showDate = !previousMessage
                  || new Date(previousMessage.createdAt).toDateString() !== new Date(message.createdAt).toDateString();
                return (
                  <div className="kitty-message-group" key={message.id}>
                    {showDate && <div className="kitty-date-divider"><span>{formatMessageDate(message.createdAt)}</span></div>}
                    <article className={`kitty-message${isMine ? " is-mine" : ""}`}>
                      {!isMine && (
                        <img
                          className="kitty-message-avatar"
                          src={message.sender?.imageUrl || selectedUser.imageUrl || FALLBACK_AVATAR}
                          alt=""
                        />
                      )}
                      <div className="kitty-message-content">
                        {message.body && <p className="kitty-message-bubble">{message.body}</p>}
                        {message.attachmentData && (
                          message.attachmentType?.startsWith("image/") ? (
                            <a className="kitty-image-attachment" href={message.attachmentData} target="_blank" rel="noreferrer">
                              <img src={message.attachmentData} alt={message.attachmentName || "Shared image"} />
                            </a>
                          ) : (
                            <a className="kitty-file-attachment" href={message.attachmentData} download={message.attachmentName || "kitty-attachment"}>
                              <FileText size={19} aria-hidden="true" />
                              <span>{message.attachmentName || "Download attachment"}</span>
                            </a>
                          )
                        )}
                        <div className="kitty-message-meta">
                          <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
                          {isMine && (message.read
                            ? <CheckCheck size={14} aria-label="Read" />
                            : <Check size={14} aria-label="Sent" />)}
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
              {typingUser && (
                <div className="kitty-typing-indicator" role="status" aria-label={`${displayName(selectedUser)} is typing`}>
                  <span /><span /><span />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="kitty-composer-wrap" onSubmit={sendMessage}>
              {attachment && (
                <div className="kitty-attachment-chip">
                  {attachment.type.startsWith("image/") ? <ImageIcon size={16} /> : <FileText size={16} />}
                  <span>{attachment.name}</span>
                  <button type="button" aria-label="Remove attachment" onClick={() => setAttachment(null)}>
                    <X size={15} />
                  </button>
                </div>
              )}
              <div className="kitty-composer">
                <div className="kitty-composer-tools">
                  <div className="kitty-emoji-wrap">
                    <button
                      type="button"
                      className="kitty-tool-button"
                      aria-label="Choose emoji"
                      aria-expanded={isEmojiPickerOpen}
                      onClick={() => setIsEmojiPickerOpen((open) => !open)}
                    >
                      <Smile size={20} />
                    </button>
                    {isEmojiPickerOpen && (
                      <div className="kitty-emoji-picker">
                        <EmojiPicker onEmojiClick={insertEmoji} height={350} width={300} />
                      </div>
                    )}
                  </div>
                  <button type="button" className="kitty-tool-button" aria-label="Attach image" onClick={() => imageInputRef.current?.click()}>
                    <ImageIcon size={19} />
                  </button>
                  <button type="button" className="kitty-tool-button" aria-label="Attach file" onClick={() => fileInputRef.current?.click()}>
                    <Paperclip size={19} />
                  </button>
                  <input
                    ref={imageInputRef}
                    className="kitty-hidden-input"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={(event) => {
                      chooseAttachment(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                  <input
                    ref={fileInputRef}
                    className="kitty-hidden-input"
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    onChange={(event) => {
                      chooseAttachment(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </div>
                <textarea
                  ref={messageInputRef}
                  value={messageText}
                  onChange={(event) => {
                    setMessageText(event.target.value);
                    sendTyping();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Type a message..."
                  aria-label="Type a message"
                  rows={1}
                  maxLength={5000}
                  disabled={isSending}
                />
                <button
                  type="submit"
                  className="kitty-send-button"
                  disabled={isSending || (!messageText.trim() && !attachment)}
                  aria-label="Send message"
                  title="Send message"
                >
                  <Send size={19} />
                </button>
              </div>
              <p className="kitty-composer-hint">Press Enter to send · Shift + Enter for a new line</p>
            </form>
          </>
        ) : (
          <div className="kitty-welcome">
            <span className="kitty-welcome-paw"><PawIllustration /></span>
            <img className="kitty-welcome-cat" src="/kitty-world-cat.png" alt="" />
            <p className="kitty-eyebrow">A LITTLE MORE CONNECTED</p>
            <h2>Every friendship starts with hello.</h2>
            <p className="kitty-welcome-copy">Pick a conversation or find a new friend to share a little joy.</p>
            <button
              type="button"
              className="kitty-welcome-button"
              onClick={() => {
                setIsComposing(true);
                setRecipientSearch("");
              }}
            >
              <Plus size={18} /> Start a conversation
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
