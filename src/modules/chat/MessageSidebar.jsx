"use client";
import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Search, Edit } from 'lucide-react';
import { pusherClient } from '@/lib/pusher';

const MessageSidebar = () => {
  const { user } = useUser();
  const [conversations, setConversations] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]); // Track online status

  useEffect(() => {
    if (!user) return;

    // 1. Subscribe to a Presence Channel
    // Note: This requires an auth endpoint /api/pusher/auth
    const presenceChannel = pusherClient.subscribe('presence-chat-room');

    // Handle initial list of online users
    presenceChannel.bind('pusher:subscription_succeeded', (members) => {
      const initialMembers = [];
      members.each((member) => {
        if (member.id !== user.id) {
          initialMembers.push({ id: member.id, ...member.info });
        }
      });
      setOnlineUsers(initialMembers);
    });

    // Handle user joining
    presenceChannel.bind('pusher:member_added', (member) => {
      setOnlineUsers((prev) => [...prev, { id: member.id, ...member.info }]);
    });

    // Handle user leaving
    presenceChannel.bind('pusher:member_removed', (member) => {
      setOnlineUsers((prev) => prev.filter((u) => u.id !== member.id));
    });

    // 2. Listen for new messages to update conversation snippets
    const chatChannel = pusherClient.subscribe('chat-room');
    chatChannel.bind('new-message', (newMessage) => {
      setConversations((prev) => {
        const existingIdx = prev.findIndex(c => c.userId === newMessage.userId);
        const updatedChat = {
          id: newMessage.userId,
          name: newMessage.senderName || 'User', 
          msg: newMessage.text,
          time: 'Just now',
          active: true,
          imageUrl: newMessage.userImage
        };

        if (existingIdx > -1) {
          const newlist = [...prev];
          newlist.splice(existingIdx, 1);
          return [updatedChat, ...newlist];
        }
        return [updatedChat, ...prev];
      });
    });

    return () => {
      pusherClient.unsubscribe('presence-chat-room');
      pusherClient.unsubscribe('chat-room');
    };
  }, [user]);

  return (
    <div className="flex h-screen w-80 flex-col border-r border-gray-800 bg-[#121212] text-white font-sans shrink-0">
      {/* Header Section */}
      <div className="p-4 pb-2">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold flex items-center gap-1 truncate">
            {user?.username || user?.firstName || 'Guest'}
            <span className="text-xs">▼</span>
          </h1>
          <Edit className="w-6 h-6 cursor-pointer hover:text-[#7404a3] transition-colors" />
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-500" />
          </div>
          <input
            type="text"
            className="block w-full rounded-lg bg-[#262626] py-2 pl-10 pr-3 text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#7404a3]"
            placeholder="Search"
          />
        </div>

        {/* --- ONLINE LIST / NOTES AREA --- */}
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {/* Current User "Your Note" */}
          <div className="flex flex-col items-center min-w-[70px]">
            <div className="relative w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center mb-1 border-2 border-transparent">
               <div className="absolute -top-2 bg-gray-800 text-[10px] px-2 py-1 rounded-xl border border-gray-700 whitespace-nowrap">
                 Your note
               </div>
               <img 
                src={user?.imageUrl || "https://via.placeholder.com/50"} 
                className="rounded-full w-full h-full object-cover" 
                alt="Your Profile" 
               />
            </div>
            <span className="text-xs text-gray-400">Your note</span>
          </div>

          {/* Real-time Online Users */}
          {onlineUsers.map((u) => (
            <div key={u.id} className="flex flex-col items-center min-w-[70px] relative">
              <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-tr from-[#7404a3] to-[#00F5D4] mb-1">
                <img 
                  src={u.imageUrl || "https://via.placeholder.com/50"} 
                  className="rounded-full w-full h-full object-cover border-2 border-[#121212]" 
                  alt={u.name} 
                />
              </div>
              {/* Presence Indicator Dot */}
              <div className="absolute bottom-6 right-1 w-3.5 h-3.5 bg-green-500 border-2 border-[#121212] rounded-full"></div>
              <span className="text-xs truncate w-full text-center px-1">{u.name?.split(' ')[0]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Real-time Conversations List */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex justify-between px-4 py-2 border-t border-gray-900 mt-2 pt-4">
          <span className="font-semibold">Messages</span>
          <span className="text-[#7404a3] font-semibold text-sm cursor-pointer hover:brightness-125">
            Requests
          </span>
        </div>

        {conversations.length === 0 ? (
          <div className="px-4 py-10 text-center text-gray-500 text-sm">
            No active chats.
          </div>
        ) : (
          conversations.map((chat) => (
            <div 
              key={chat.id} 
              className="flex items-center gap-3 px-4 py-3 hover:bg-[#1A1A1A] cursor-pointer transition-colors group"
            >
              <div className="relative shrink-0">
                <div className="w-14 h-14 rounded-full bg-gray-600 overflow-hidden border border-gray-800">
                  <img src={chat.imageUrl} alt={chat.name} className="w-full h-full object-cover" />
                </div>
                {/* Dynamically check if this conversation partner is online */}
                {onlineUsers.some(u => u.id === chat.id) && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-[#121212] rounded-full"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{chat.name}</p>
                <p className="text-xs text-gray-500 truncate">
                  {chat.msg} · {chat.time}
                </p>
              </div>

              <div className="w-2 h-2 rounded-full bg-[#00F5D4]"></div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MessageSidebar;