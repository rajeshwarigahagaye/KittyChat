"use client";

import { Component } from "react";
import { logClientError, dispatchNotification } from "../utils/errorHandling";
import styles from "./GlobalErrorBoundary.module.css";

export default class GlobalErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    logClientError("REACT_RENDER_ERROR", error);
    dispatchNotification("Oops! Something went wrong. Please try again.", "error", {
      dedupeKey: "react-render-error",
      persistent: true,
    });
  }

  retry = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className={styles.page} role="alert">
          <section className={styles.card}>
            <span className={styles.illustration} aria-hidden="true">🐾</span>
            <h1>Oops! Kitty needs a moment.</h1>
            <p>This part of the app couldn't load. Your other Kitty pages are still safe.</p>
            <button type="button" onClick={this.retry}>Reload this page</button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
