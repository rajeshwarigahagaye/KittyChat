"use client";

import Link from "next/link";
import { MessageCircle, UserRoundPlus } from "lucide-react";
import MessageSidebar from "../../src/modules/chat/MessageSidebar";

export default function MessageInboxPage() {
  return (
    <main className="message-page message-inbox-page">
      <div className="message-layout">
        <MessageSidebar />
        <section className="message-window message-inbox-empty">
          <div className="message-empty-state">
            <span className="message-empty-state-icon"><MessageCircle size={23} aria-hidden="true" /></span>
            <h1>Your ideas are better shared</h1>
            <p>Choose a conversation or start a new message to chat with a friend.</p>
            <Link href="/search"><UserRoundPlus size={16} /> Find people</Link>
            <Link href="/message/community" className="message-community-link">Visit the Kitty community chat</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
