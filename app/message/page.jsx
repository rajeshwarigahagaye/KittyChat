"use client";
import Message from "../../pages/message/Message";

import ChatRoom from "../../src/modules/chat/ChatRoom";
import OnlineList from "../../src/modules/chat/OnlineList";

export default function Page({ params }) {
  return (
    <div className="h-screen bg-white dark:bg-zinc-950 ml-[6.9rem]"><Message/></div>
  );
}