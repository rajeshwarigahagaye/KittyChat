"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Cat,
  CheckCircle2,
  Info,
  TriangleAlert,
  X,
} from "lucide-react";
import styles from "./ToastProvider.module.css";

const ToastContext = createContext(null);
const EXIT_ANIMATION_MS = 180;
const MAX_VISIBLE_TOASTS = 4;
const AUTO_DISMISS_MS = {
  error: 8000,
  warning: 8000,
  success: 5000,
  info: 5000,
  loading: 0,
};
const icons = {
  error: AlertCircle,
  warning: TriangleAlert,
  success: CheckCircle2,
  info: Info,
  loading: Cat,
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const toastsRef = useRef([]);
  const nextId = useRef(0);
  const timers = useRef(new Map());
  const recentKeys = useRef(new Map());

  const updateToasts = useCallback((updater) => {
    const next = typeof updater === "function" ? updater(toastsRef.current) : updater;
    toastsRef.current = next;
    setToasts(next);
  }, []);

  const removeToast = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    updateToasts((current) => current.filter((toast) => toast.id !== id));
  }, [updateToasts]);

  const dismissToast = useCallback((id) => {
    const toast = toastsRef.current.find((item) => item.id === id);
    if (!toast || toast.exiting) return;

    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    updateToasts((current) => current.map((item) => (
      item.id === id ? { ...item, exiting: true } : item
    )));
    timers.current.set(id, setTimeout(() => removeToast(id), EXIT_ANIMATION_MS));
  }, [removeToast, updateToasts]);

  const showToast = useCallback((message, type = "info", options = {}) => {
    if (typeof message !== "string" || !message.trim()) {
      throw new TypeError("Toast messages must be non-empty strings.");
    }
    if (!Object.prototype.hasOwnProperty.call(icons, type)) {
      throw new TypeError(`Unsupported toast type: ${type}`);
    }

    const dedupeKey = options.dedupeKey || `${type}:${message.trim()}`;
    const now = Date.now();
    const activeToast = toastsRef.current.find((item) => item.dedupeKey === dedupeKey);
    if (activeToast) return activeToast.id;
    const previous = recentKeys.current.get(dedupeKey);
    if (previous && previous.expiresAt > now) return previous.id;

    const id = ++nextId.current;
    const toast = {
      id,
      message: message.trim(),
      type,
      action: options.action,
      dedupeKey,
      exiting: false,
    };
    const current = toastsRef.current;
    const overflow = Math.max(0, current.length - MAX_VISIBLE_TOASTS + 1);
    const removed = current.slice(0, overflow);
    for (const oldToast of removed) {
      const oldTimer = timers.current.get(oldToast.id);
      if (oldTimer) clearTimeout(oldTimer);
      timers.current.delete(oldToast.id);
    }
    updateToasts([...current.slice(overflow), toast]);
    recentKeys.current.set(dedupeKey, {
      id,
      expiresAt: now + Math.max(0, options.dedupeMs ?? 3000),
    });

    const duration = options.duration ?? AUTO_DISMISS_MS[type];
    const persistent = options.persistent ?? type === "loading";
    if (!persistent && duration > 0) {
      timers.current.set(id, setTimeout(() => dismissToast(id), duration));
    }

    for (const [key, entry] of recentKeys.current) {
      if (entry.expiresAt <= now) recentKeys.current.delete(key);
    }
    while (recentKeys.current.size > 100) {
      recentKeys.current.delete(recentKeys.current.keys().next().value);
    }
    return id;
  }, [dismissToast, updateToasts]);

  useEffect(() => () => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
    recentKeys.current.clear();
  }, []);

  const contextValue = useMemo(() => ({ showToast, dismissToast }), [dismissToast, showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className={styles.viewport} role="region" aria-label="Notifications">
        {toasts.map((toast) => {
          const Icon = icons[toast.type];
          const safeHref = typeof toast.action?.href === "string"
            && toast.action.href.startsWith("/")
            && !toast.action.href.startsWith("//")
            ? toast.action.href
            : null;
          return (
            <div
              className={`${styles.toast} ${styles[toast.type]}${toast.exiting ? ` ${styles.exiting}` : ""}`}
              key={toast.id}
              role={toast.type === "error" || toast.type === "warning" ? "alert" : "status"}
              aria-live={toast.type === "error" ? "assertive" : "polite"}
              aria-atomic="true"
            >
              <Icon className={`${styles.icon}${toast.type === "loading" ? ` ${styles.loadingIcon}` : ""}`} size={20} aria-hidden="true" />
              <span className={styles.message}>{toast.message}</span>
              {toast.action?.label && safeHref && (
                <a className={styles.action} href={safeHref}>{toast.action.label}</a>
              )}
              {toast.action?.label && !safeHref && typeof toast.action.onClick === "function" && (
                <button className={styles.action} type="button" onClick={toast.action.onClick}>
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                className={styles.dismiss}
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
