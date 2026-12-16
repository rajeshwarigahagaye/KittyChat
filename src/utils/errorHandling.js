const GENERIC_ERROR = "Oops! Something went wrong. Please try again.";
const NETWORK_ERROR = "Meow! Looks like your internet connection is having a nap.";
const SERVER_ERROR = "Our kitty server needs a little rest. Please try again.";
const SENSITIVE_MESSAGE = /\b(prisma|sqlite|database|sql|stack|trace|node_modules|password|secret|token|api[_ -]?key|P\d{4})\b|[A-Z]:\\|\/(?:home|users?|var|etc|private)\//i;
const PRIVATE_VALUE = /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|https?:\/\/|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}/i;

function safeUserMessage(message, fallback) {
  if (typeof message !== "string") return fallback;
  const normalized = message.replace(/\s+/g, " ").trim();
  if (!normalized || normalized.length > 180 || SENSITIVE_MESSAGE.test(normalized) || PRIVATE_VALUE.test(normalized)) return fallback;
  return normalized;
}

export function friendlyErrorMessage(error, fallback = GENERIC_ERROR) {
  if (error?.name === "AbortError") return null;

  const status = Number(error?.status || error?.response?.status);
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don't have permission to perform this action.";
  if (status === 408 || status === 504 || error?.name === "TimeoutError") {
    return "Kitty is taking a little too long. Please try again.";
  }
  if (status === 429) return "Meow! Please wait a moment before trying again.";
  if (status >= 500) return SERVER_ERROR;
  if (error?.code === "ERR_NETWORK" || error instanceof TypeError) return NETWORK_ERROR;
  return safeUserMessage(error?.userMessage || error?.message, fallback);
}

function redact(value) {
  return String(value || "")
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]")
    .replace(/\b(password|secret|authorization|api[\s_-]?key)\b(?:\s*[:=]\s*|\s+)(?:bearer\s+)?[^\s,;]+/gi, "$1=[redacted]")
    .replace(/\btoken(?:\s*[:=]\s*|\s+bearer\s+)\S+/gi, "token=[redacted]")
    .replace(/\btoken\s+(?=[A-Za-z0-9._-]{20,}\b)\S+/gi, "token=[redacted]")
    .replace(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{8,}\b/g, "[token]")
    .replace(/(?:[A-Z]:\\|\/(?:home|users?|var|etc|private|tmp|opt|srv|workspace|app)\/)[^\s"'<>]*/gi, "[path]")
    .replace(/https?:\/\/[^\s"'<>]+/gi, "[url]")
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[email]")
    .slice(0, 240);
}

export function logSafeError(scope, error, context = {}) {
  const details = {
    name: typeof error?.name === "string" ? error.name : "Error",
    code: typeof error?.code === "string" ? error.code.slice(0, 40) : undefined,
    message: redact(error?.message || error),
  };
  if (Number.isInteger(context.status)) details.status = context.status;
  if (typeof context.endpoint === "string") details.endpoint = context.endpoint.slice(0, 100);
  if (typeof error?.digest === "string") details.digest = error.digest.slice(0, 80);

  console.warn(`[${scope}]`, details);
}

export const logClientError = logSafeError;

export function dispatchNotification(message, type = "error", options = {}) {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(new CustomEvent("kitty:notification", {
    detail: { message, type, ...options },
  }));
}

export function apiResponseMessage(status, payload) {
  if (status === 401) return friendlyErrorMessage({ status });
  if (status === 403) return friendlyErrorMessage({ status });
  if (status >= 500) return SERVER_ERROR;
  if (status === 408 || status === 504) return friendlyErrorMessage({ status });
  const fallback = status === 404
    ? "We couldn't find what you were looking for."
    : GENERIC_ERROR;
  return safeUserMessage(payload?.error, fallback);
}
