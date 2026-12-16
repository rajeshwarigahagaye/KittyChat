"use client";

import { useEffect } from "react";
import styles from "./error.module.css";
import { useToast } from "../src/components/ToastProvider";
import { logClientError } from "../src/utils/errorHandling";

export default function Error({ error, reset }) {
  const { showToast } = useToast();

  useEffect(() => {
    logClientError("APP_ROUTE_ERROR", error);
    showToast("Oops! Kitty couldn't load this page. Please try again.", "error", {
      dedupeKey: "app-route-error",
      persistent: true,
    });
  }, [error, showToast]);

  return (
    <main className={styles.page}>
      <section className={styles.card} role="alert">
        <h1>Something went wrong</h1>
        <p>Kitty couldn’t load this page. Please try again.</p>
        <button type="button" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
