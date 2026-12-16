import assert from "node:assert/strict";
import test from "node:test";
import { apiResponseMessage, friendlyErrorMessage, logSafeError } from "../errorHandling.js";

test("maps authentication, network, and server failures to friendly messages", () => {
  assert.equal(friendlyErrorMessage({ status: 401 }), "Your session has expired. Please sign in again.");
  assert.equal(friendlyErrorMessage(new TypeError("fetch failed")), "Meow! Looks like your internet connection is having a nap.");
  assert.equal(friendlyErrorMessage({ status: 503, message: "Database unavailable" }), "Our kitty server needs a little rest. Please try again.");
});

test("does not pass internal API error details through to users", () => {
  assert.equal(apiResponseMessage(400, { error: "Prisma error at C:\\private\\server.js" }), "Oops! Something went wrong. Please try again.");
  assert.equal(apiResponseMessage(400, { error: "Invalid email: kitty@example.com" }), "Oops! Something went wrong. Please try again.");
  assert.equal(apiResponseMessage(400, { error: "Database rejected request (P2002)" }), "Oops! Something went wrong. Please try again.");
  assert.equal(apiResponseMessage(400, { error: "Please check the information you entered." }), "Please check the information you entered.");
});

test("ignores intentionally aborted requests", () => {
  assert.equal(friendlyErrorMessage({ name: "AbortError" }), null);
});

test("redacts secrets and filesystem paths from diagnostic logs", () => {
  const originalWarn = console.warn;
  let logged = "";
  console.warn = (...parts) => {
    logged = parts.map((part) => typeof part === "string" ? part : JSON.stringify(part)).join(" ");
  };
  try {
    logSafeError("TEST", new Error("database password hunter2 token=abc123 at /private/server/path"));
  } finally {
    console.warn = originalWarn;
  }

  assert.doesNotMatch(logged, /hunter2|abc123|\/private\/server\/path/);
  assert.match(logged, /\[redacted\]/);
  assert.match(logged, /\[path\]/);
});
