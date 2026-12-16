"use client";

import { useEffect, useState } from "react";
import { pusherClient } from '@/lib/pusher';

export default function OnlineList({ chatId }) {
  const [activeUsers, setActiveUsers] = useState([]);

  useEffect(() => {
    // Note the 'presence-' prefix
    const channel = pusherClient.subscribe(`presence-chat-${chatId}`);

    // 1. Get the initial list of everyone already there
    channel.bind("pusher:subscription_succeeded", (members) => {
      const users = [];
      members.each((member) => users.push(member.info));
      setActiveUsers(users);
    });

    // 2. Someone new joins
    channel.bind("pusher:member_added", (member) => {
      setActiveUsers((prev) => [...prev, member.info]);
    });

    // 3. Someone leaves/closes tab
    channel.bind("pusher:member_removed", (member) => {
      setActiveUsers((prev) => prev.filter((u) => u.id !== member.id));
    });

    return () => {
      pusherClient.unsubscribe(`presence-chat-${chatId}`);
    };
  }, [chatId]);

  return (
    <div className="p-4 border-l bg-gray-50 w-48">
      <h3 className="text-sm font-bold mb-4">Online — {activeUsers.length}</h3>
      <ul className="space-y-2">
        {activeUsers.map((u, i) => (
          <li key={i} className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="truncate">{u.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}