"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { AlertCircle, Bell, CheckCheck, Heart, MessageCircle, MoreHorizontal, Trash2, UserPlus } from "lucide-react";
import { pusherClient } from "@/lib/pusher";

const STORAGE_PREFIX = "kitty-notifications";
const starterNotifications = [
  { id: "starter-update-1", type: "like", user: "Kitty community", content: "shared a fresh idea for your boards.", time: "4h", unread: true },
  { id: "starter-update-2", type: "suggestion", user: "Kitty picks", content: "found animals and ideas you might love.", time: "1d", unread: true },
  { id: "starter-update-3", type: "follow", user: "Welcome to Kitty", content: "your saved ideas are ready whenever you are.", time: "2d", unread: false },
];

const iconByType = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
};

const createId = () => globalThis.crypto?.randomUUID?.() || `notice-${Date.now()}`;

export default function Notification() {
  const { user, isLoaded } = useUser();
  const storageId = user?.id || "guest";
  const storageKey = `${STORAGE_PREFIX}:${storageId}`;
  const [notifications, setNotifications] = useState([]);
  const [loadedKey, setLoadedKey] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : starterNotifications;
      setNotifications(Array.isArray(parsed) ? parsed : starterNotifications);
    } catch (error) {
      console.error("Could not load notifications:", error);
      setNotifications(starterNotifications);
    } finally {
      setLoadedKey(storageKey);
    }
  }, [isLoaded, storageKey]);

  useEffect(() => {
    if (loadedKey !== storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(notifications));
    } catch (error) {
      console.error("Could not save notifications:", error);
    }
  }, [loadedKey, notifications, storageKey]);

  useEffect(() => {
    if (!isLoaded) return undefined;
    let channel;
    try {
      channel = pusherClient.subscribe("notifications");
      channel.bind("new-notification", (data) => {
        setNotifications((current) => {
          const id = data.id || createId();
          if (current.some((notification) => notification.id === id)) return current;
          return [{
            ...data,
            id,
            unread: true,
            time: "Just now",
          }, ...current];
        });
      });
    } catch (error) {
      console.error("Could not connect to live notifications:", error);
    }
    return () => {
      if (channel) {
        channel.unbind("new-notification");
        pusherClient.unsubscribe("notifications");
      }
    };
  }, [isLoaded]);

  const unreadCount = useMemo(() => notifications.filter((notification) => notification.unread).length, [notifications]);
  const markAsRead = useCallback((id) => {
    setNotifications((current) => current.map((notification) => (
      notification.id === id ? { ...notification, unread: false } : notification
    )));
  }, []);
  const markAllRead = useCallback(() => {
    setNotifications((current) => current.map((notification) => ({ ...notification, unread: false })));
  }, []);
  const dismiss = useCallback((id) => {
    setNotifications((current) => current.filter((notification) => notification.id !== id));
  }, []);
  const clearAll = () => {
    if (window.confirm("Clear all notifications?")) setNotifications([]);
  };

  if (!isLoaded || loadedKey !== storageKey) {
    return <div className="notification-screen kitty-notification-loading" role="status">Loading notifications…</div>;
  }

  return (
    <main className="notification-screen kitty-notifications">
      <header className="kitty-notification-header">
        <div><span className="kitty-notification-eyebrow">Stay in the loop</span><h1>Notifications</h1></div>
        <div className="kitty-notification-actions">
          <button type="button" onClick={markAllRead} disabled={!unreadCount}><CheckCheck size={16} /> Mark all read</button>
          <button type="button" className="kitty-notification-clear" onClick={clearAll} disabled={!notifications.length}><Trash2 size={16} /> Clear all</button>
        </div>
      </header>
      <section className="kitty-notification-list" aria-label="Recent updates">
        <div className="kitty-notification-section-title"><h2>Updates</h2>{unreadCount > 0 && <span>{unreadCount} new</span>}</div>
        {notifications.length === 0 ? (
          <div className="kitty-notification-empty"><Bell size={32} /><h2>You’re all caught up</h2><p>New updates will appear here.</p></div>
        ) : notifications.map((notification) => {
          const Icon = iconByType[notification.type] || AlertCircle;
          return (
            <article className={`kitty-notification-item ${notification.unread ? "unread" : ""}`} key={notification.id}>
              {notification.userImage
                ? <img className="kitty-notification-avatar" src={notification.userImage} alt="" />
                : <span className={`kitty-notification-icon ${notification.type || "default"}`}><Icon size={19} aria-hidden="true" /></span>}
              <button type="button" className="kitty-notification-copy" onClick={() => markAsRead(notification.id)} aria-pressed={!notification.unread}>
                <span><strong>{notification.user || notification.senderName || "Kitty"}</strong> {notification.content || notification.message || "shared an update with you."}</span>
                <time>{notification.time || "Recently"}</time>
              </button>
              {notification.unread && <span className="kitty-notification-dot" aria-label="Unread" />}
              <button type="button" className="kitty-notification-dismiss" onClick={() => dismiss(notification.id)} aria-label="Dismiss notification"><MoreHorizontal size={19} /></button>
            </article>
          );
        })}
      </section>
    </main>
  );
}
