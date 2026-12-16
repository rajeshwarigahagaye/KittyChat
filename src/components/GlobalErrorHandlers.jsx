"use client";

import { useEffect } from "react";
import axios from "axios";
import { pusherClient } from "../../lib/pusher";
import { useToast } from "./ToastProvider";
import {
  dispatchNotification,
  friendlyErrorMessage,
  logClientError,
} from "../utils/errorHandling";

export default function GlobalErrorHandlers() {
  const { dismissToast, showToast } = useToast();

  useEffect(() => {
    let offlineToastId = null;

    const handleNotification = (event) => {
      const { message, type = "info", ...options } = event.detail || {};
      if (typeof message === "string" && message) showToast(message, type, options);
    };

    const handleRuntimeError = (event) => {
      logClientError("WINDOW_ERROR", event.error || event.message);
      showToast("Oops! Something went wrong. Please try again.", "error", {
        dedupeKey: "window-runtime-error",
        persistent: true,
      });
    };

    const handleUnhandledRejection = (event) => {
      const error = event.reason;
      if (error?.name === "AbortError") return;
      logClientError("UNHANDLED_REJECTION", error);
      const message = friendlyErrorMessage(error);
      if (message) {
        showToast(message, "error", {
          dedupeKey: `unhandled:${error?.name || "error"}:${error?.status || "unknown"}`,
        });
      }
    };

    const handleOffline = () => {
      offlineToastId = showToast("Meow! Your connection seems unstable.", "warning", {
        dedupeKey: "browser-offline",
        persistent: true,
      });
    };

    const handleOnline = () => {
      if (offlineToastId) dismissToast(offlineToastId);
      offlineToastId = null;
      showToast("You're back online. Kitty is ready!", "success", {
        dedupeKey: "browser-online",
      });
    };

    let hadConnectionIssue = false;
    const handlePusherState = ({ current }) => {
      if (current === "unavailable" || current === "failed" || current === "disconnected") {
        hadConnectionIssue = true;
        showToast("Meow! Live chat is reconnecting.", "warning", {
          dedupeKey: "pusher-connection",
          duration: 10_000,
        });
      } else if (current === "connected" && hadConnectionIssue) {
        hadConnectionIssue = false;
        showToast("Live chat is back online!", "success", {
          dedupeKey: "pusher-reconnected",
        });
      }
    };

    const handlePusherError = (error) => {
      logClientError("PUSHER_CONNECTION_ERROR", error);
      showToast("Meow! Live chat is having trouble connecting.", "warning", {
        dedupeKey: "pusher-connection",
        duration: 10_000,
      });
    };

    const axiosInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (!axios.isCancel(error)) {
          logClientError("AXIOS_REQUEST_FAILED", error, {
            status: error.response?.status,
          });
          const message = friendlyErrorMessage(error);
          if (message) {
            dispatchNotification(message, "error", {
              dedupeKey: `axios:${error.response?.status || error.code || "network"}`,
              persistent: error.response?.status === 401,
              action: error.response?.status === 401
                ? { label: "Sign in", href: "/sign-in" }
                : undefined,
            });
          }
        }
        return Promise.reject(error);
      }
    );

    window.addEventListener("kitty:notification", handleNotification);
    window.addEventListener("error", handleRuntimeError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    pusherClient.connection.bind("state_change", handlePusherState);
    pusherClient.connection.bind("error", handlePusherError);

    return () => {
      window.removeEventListener("kitty:notification", handleNotification);
      window.removeEventListener("error", handleRuntimeError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      pusherClient.connection.unbind("state_change", handlePusherState);
      pusherClient.connection.unbind("error", handlePusherError);
      axios.interceptors.response.eject(axiosInterceptor);
    };
  }, [dismissToast, showToast]);

  return null;
}
