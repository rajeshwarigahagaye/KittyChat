"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import styles from "./ToastProvider.module.css";

const ToastContext = createContext(null);
const icons = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2,
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, type = "info") => {
    if (typeof message !== "string" || !message.trim()) {
      throw new TypeError("Toast messages must be non-empty strings.");
    }
    if (!Object.hasOwn(icons, type)) {
      throw new TypeError(`Unsupported toast type: ${type}`);
    }

    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-3), { id, message, type }]);
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, type === "error" ? 8000 : 5000)
    );
  }, []);

  useEffect(() => () => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={styles.viewport} role="region" aria-label="Notifications">
        {toasts.map((toast) => {
          const Icon = icons[toast.type];
          return (
            <div
              className={`${styles.toast} ${styles[toast.type]}`}
              key={toast.id}
              role={toast.type === "error" ? "alert" : "status"}
            >
              <Icon className={styles.icon} size={20} aria-hidden="true" />
              <span className={styles.message}>{toast.message}</span>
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
