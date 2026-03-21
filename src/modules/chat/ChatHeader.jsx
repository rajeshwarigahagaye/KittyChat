"use client";
import { MoreHorizontal, Phone, Video } from 'lucide-react';

export default function ChatHeader({ name, image }) {
  return (
    <div className="h-16 border-b border-gray-800 flex items-center justify-between px-6 bg-[#121212]">
      <div className="flex items-center gap-3">
        <img src={image || "/api/placeholder/40/40"} className="w-10 h-10 rounded-full object-cover" />
        <span className="font-bold text-white">{name || "Chat Room"}</span>
      </div>
      <div className="flex gap-4 text-gray-400">
        <Phone className="w-5 h-5 cursor-pointer hover:text-white" />
        <Video className="w-5 h-5 cursor-pointer hover:text-white" />
        <MoreHorizontal className="w-5 h-5 cursor-pointer hover:text-white" />
      </div>
    </div>
  );
}