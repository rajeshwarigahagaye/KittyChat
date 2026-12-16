import {
  apiResponseMessage,
  dispatchNotification,
  friendlyErrorMessage,
  logClientError,
} from "./errorHandling";

const DEFAULT_TIMEOUT_MS = 15_000;

function getRequestDetails(input, init) {
  const url = typeof input === "string" ? input : input?.url || "";
  const method = (init?.method || input?.method || "GET").toUpperCase();
  let endpoint = url;

  try {
    const origin = typeof window === "undefined" ? "http://localhost" : window.location.origin;
    endpoint = new URL(url, origin).pathname
      .replace(/\/[A-Za-z0-9_-]{20,}(?=\/|$)/g, "/[id]");
  } catch {
    endpoint = "/api";
  }

  return { method, endpoint };
}

function notifyApiError(message, status, method, endpoint) {
  const action = status === 401
    ? { label: "Sign in", href: "/sign-in" }
    : undefined;
  dispatchNotification(message, status === 503 ? "warning" : "error", {
    dedupeKey: `api:${method}:${endpoint}:${status || "network"}`,
    dedupeMs: 15_000,
    persistent: status === 401,
    action,
  });
}

export async function apiFetch(input, init = {}, config = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, notify = true } = config;
  const requestSignal = init.signal || input?.signal;
  const controller = new AbortController();
  const { method, endpoint } = getRequestDetails(input, init);
  let timedOut = false;
  let timeoutId;
  const forwardAbort = () => controller.abort(requestSignal.reason);

  if (requestSignal?.aborted) {
    throw new DOMException("The request was aborted.", "AbortError");
  }
  requestSignal?.addEventListener("abort", forwardAbort, { once: true });

  if (timeoutMs > 0) {
    timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
  }

  let response;
  try {
    response = await fetch(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (requestSignal?.aborted && !timedOut) throw error;
    const requestError = timedOut
      ? Object.assign(new Error("Request timed out."), { name: "TimeoutError", status: 408 })
      : error;
    const message = friendlyErrorMessage(requestError);
    if (message) {
      logClientError("API_REQUEST_FAILED", requestError, { endpoint });
      if (notify) notifyApiError(message, requestError.status, method, endpoint);
      throw Object.assign(new Error(message), { name: requestError.name, status: requestError.status });
    }
    throw error;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    requestSignal?.removeEventListener("abort", forwardAbort);
  }

  const contentType = response.headers.get("content-type") || "";
  const redirectedToHtml = response.redirected && !contentType.includes("application/json");
  if (!response.ok || redirectedToHtml) {
    const status = redirectedToHtml ? 401 : response.status;
    let payload = null;
    if (contentType.includes("application/json")) {
      try {
        payload = await response.clone().json();
      } catch {
        payload = null;
      }
    }
    const message = apiResponseMessage(status, payload);
    logClientError("API_RESPONSE_FAILED", new Error(`${method} ${endpoint}`), {
      endpoint,
      status,
    });
    if (notify) notifyApiError(message, status, method, endpoint);
  }

  return response;
}
