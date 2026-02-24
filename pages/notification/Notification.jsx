"use client";
import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, UserPlus, AlertCircle, CheckCheck, Trash2 } from 'lucide-react';
import { pusherClient } from '@/lib/pusher';

export default function Notification() {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        const channel = pusherClient.subscribe('notifications');
        channel.bind('new-notification', (data) => {
            setNotifications((prev) => [
                { id: Date.now(), ...data, unread: true, time: 'Just now' },
                ...prev
            ]);
        });
        return () => pusherClient.unsubscribe('notifications');
    }, []);

    const markAsRead = (id) => {
        setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
    };

    // --- NEW: Clear All Function ---
    const clearAll = () => {
        if (window.confirm("Are you sure you want to delete all notifications?")) {
            setNotifications([]);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'like': return <Heart className="text-red-500" size={20} />;
            case 'comment': return <MessageCircle className="text-blue-500" size={20} />;
            case 'follow': return <UserPlus className="text-green-500" size={20} />;
            default: return <AlertCircle className="text-amber-500" size={20} />;
        }
    };

    return (
        <div className="flex flex-col h-screen w-full  bg-white dark:bg-zinc-950 max-w-full border-x dark:border-zinc-800  overflow-x-hidden">
            {/* Header */}
            <div className="p-4 border-b  w-full  dark:border-zinc-800 flex justify-between  bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10 text-black">
                <h2 className="text-xl font-bold dark:text-black">Notifications</h2>
                <div className="flex gap-4 w-full justify-end">
                    <button
                        onClick={markAllRead}
                        className="flex items-center justify-center gap-1 w-[120px] h-10 text-sm text-blue-600 hover:text-blue-500 font-medium bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg transition-all"
                    >
                        <CheckCheck size={16} />
                        <span>Mark read</span>
                    </button>
                    <button onClick={clearAll} className="flex items-center justify-center gap-1 w-[120px] h-10 text-sm text-red-600 hover:text-red-500 font-medium bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg transition-all">
                        <Trash2 size={16} /> Clear All
                    </button>
                </div>
            </div>

            {/* Notification List */}
            <div className=" p-10 flex-1 overflow-y-auto w-full max-w-full h-screen bg-white dark:bg-zinc-950 ">
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center h-64 text-gray-500 justify-center">
                        <Trash2 size={48} className="mb-2 opacity-10 " />
                        <p>Your inbox is empty</p>
                    </div>
                ) : (
                    notifications.map((notif) => (
                        <div key={notif.id} onClick={() => markAsRead(notif.id)} className={`flex items-start gap-4 p-4 border-b dark:border-zinc-800 cursor-pointer transition-colors ${notif.unread ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-zinc-900'}`}>
                            <div className="mt-1">{getIcon(notif.type)}</div>
                            <div className="flex-1">
                                <p className="text-sm dark:text-gray-200">
                                    <span className="font-bold dark:text-white">{notif.user || notif.senderName}</span> {notif.content || notif.message}
                                </p>
                                <span className="text-xs text-gray-400 mt-1 block">{notif.time}</span>
                            </div>
                            {notif.unread && <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}