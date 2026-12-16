"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { MessageCircle, Plus, Search, UserRoundPlus, X } from "lucide-react";
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function MessageSidebar() {
  const { user, isLoaded } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isComposing, setIsComposing] = useState(false);
  const [query, setQuery] = useState("");
  const [conversationQuery, setConversationQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");
  const filteredConversations = conversations.filter((conversation) => (
    `${conversation.user?.username || ""} ${conversation.lastMessage?.body || ""}`
      .toLowerCase()
      .includes(conversationQuery.trim().toLowerCase())
  ));

  useEffect(() => {
    if (!isLoaded) return undefined;
    if (!user) {
      setIsLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const loadConversations = async () => {
      setIsLoading(true);
      try {
        const ensureResponse = await apiFetch("/api/user/ensure", { signal: controller.signal });
        if (!ensureResponse.ok) throw new Error("Your Kitty profile could not be loaded.");
        const response = await apiFetch("/api/conversations", { signal: controller.signal });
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
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    loadConversations();
    return () => controller.abort();
  }, [isLoaded, user]);

  useEffect(() => {
    if (!isComposing || query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setIsSearching(true);
      setError("");
      try {
        const response = await apiFetch(`/api/users?query=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error("People search is unavailable.");
        setResults(Array.isArray(data) ? data : []);
      } catch (searchError) {
        if (searchError.name !== "AbortError") {
          logClientError("MESSAGE_RECIPIENT_SEARCH_FAILED", searchError);
          setError(searchError instanceof Error ? searchError.message : "People search is unavailable.");
        }
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [isComposing, query]);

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
      router.push(`/chat/${data.id}`);
    } catch (startError) {
      logClientError("CONVERSATION_START_FAILED", startError);
      setError(startError instanceof Error ? startError.message : "Could not start this conversation.");
    }
  };

  return (
    <aside className="message-sidebar" aria-label="Conversations">
      <div className="message-sidebar-header">
        <div className="message-sidebar-title-row">
          <h1>Messages</h1>
          <button type="button" className="message-new-button" onClick={() => { setIsComposing((open) => !open); setQuery(""); setError(""); }} aria-label={isComposing ? "Close new message" : "New message"} aria-expanded={isComposing}>
            {isComposing ? <X size={18} /> : <Plus size={19} />}
          </button>
        </div>
        {isComposing ? (
          <div className="message-recipient-search">
            <label htmlFor="message-recipient"><UserRoundPlus size={16} /> Start a conversation</label>
            <div className="message-sidebar-search">
              <Search size={16} aria-hidden="true" />
              <input id="message-recipient" type="search" autoFocus minLength={2} placeholder="Search people" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            {isSearching && <p className="message-sidebar-feedback" role="status">Searching…</p>}
            {!isSearching && query.trim().length >= 2 && results.length === 0 && <p className="message-sidebar-feedback">No people found.</p>}
            <div className="message-recipient-results">
              {results.map((person) => (
                <button type="button" key={person.id} onClick={() => startConversation(person.id)}>
                  <img src={person.imageUrl || "/cat_Logo.jpeg"} alt="" />
                  <span>{person.username || person.firstName || "Kitty member"}</span>
                  <MessageCircle size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <label className="message-sidebar-search">
            <Search size={16} aria-hidden="true" />
            <input type="search" aria-label="Search conversations" placeholder="Search conversations" value={conversationQuery} onChange={(event) => setConversationQuery(event.target.value)} />
          </label>
        )}
      </div>

      {error && <p className="message-sidebar-error" role="alert">{error}</p>}

      <div className="message-sidebar-list">
        <h2 className="message-sidebar-heading">Your conversations</h2>
        {isLoading ? <p className="message-sidebar-empty" role="status">Loading messages…</p>
          : conversations.length === 0 ? (
            <div className="message-sidebar-empty-state">
              <span><MessageCircle size={18} /></span>
              <strong>Start a conversation</strong>
              <p>Find a friend and share the ideas you love.</p>
              <button type="button" onClick={() => setIsComposing(true)}>New message</button>
            </div>
          ) : filteredConversations.length === 0 ? (
            <p className="message-sidebar-empty">{conversationQuery ? "No conversations match your search." : "New conversations will appear here."}</p>
          ) : filteredConversations.map((conversation) => (
            <Link
              href={`/chat/${conversation.id}`}
              key={conversation.id}
              className={`message-conversation ${pathname === `/chat/${conversation.id}` ? "active" : ""}`}
              aria-current={pathname === `/chat/${conversation.id}` ? "page" : undefined}
            >
              <img src={conversation.user?.imageUrl || "/cat_Logo.jpeg"} alt="" />
              <div className="message-conversation-copy">
                <p>{conversation.user?.username || "Kitty member"}</p>
                <p>{conversation.lastMessage?.body || "Start a conversation"}</p>
              </div>
              {conversation.lastMessage?.createdAt && <time>{new Date(conversation.lastMessage.createdAt).toLocaleDateString()}</time>}
            </Link>
          ))}
      </div>
      {!user && isLoaded && <p className="message-sidebar-feedback"><Link href="/sign-in">Sign in</Link> to see your conversations.</p>}
    </aside>
  );
}
