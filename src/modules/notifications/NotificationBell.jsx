"use client";
import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { pusherClient } from '@/lib/pusher';
import NotificationDropdown from './NotificationDropdown';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Subscribe to a notification channel
    const channel = pusherClient.subscribe('notifications');

    channel.bind('new-notification', (data) => {
      // Play a sound or show a toast here if you like
      setNotifications((prev) => [data, ...prev]);
    });

    return () => pusherClient.unsubscribe('notifications');
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 relative transition-colors"
      >
        <Bell size={24} className="text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-zinc-950">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <NotificationDropdown 
          items={notifications} 
          onClose={() => setIsOpen(false)} 
          setNotifications={setNotifications}
        />
      )}
    </div>
  );
}