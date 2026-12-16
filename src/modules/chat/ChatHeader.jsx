"use client";
import { MoreHorizontal, Phone, Video } from 'lucide-react';

export default function ChatHeader({ name, image }) {
  return (
    <div className="h-16 border-b border-gray-800 flex items-center justify-between px-4 sm:px-6 bg-[#121212]">
      <div className="flex min-w-0 items-center gap-3">
        <img
          src={image || "/cat_Logo.jpeg"}
          alt={name || "Chat room avatar"}
          className="h-10 w-10 rounded-full object-cover"
        />
        <span className="truncate font-bold text-white">{name || "Chat Room"}</span>
      </div>
      <div className="flex gap-3 text-gray-400 sm:gap-4">
        <a href="tel:+15550199" aria-label="Call contact" className="rounded-md p-1 transition hover:text-white">
          <Phone className="h-5 w-5" />
        </a>
        <a href="mailto:hello@kitty.community" aria-label="Email contact" className="rounded-md p-1 transition hover:text-white">
          <Video className="h-5 w-5" />
        </a>
        <button type="button" aria-label="More options" className="rounded-md p-1 transition hover:text-white">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}