"use client";

import { useEffect } from "react";
import { logClientError } from "../src/utils/errorHandling";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    logClientError("ROOT_LAYOUT_ERROR", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{
        display: "grid",
        minHeight: "100vh",
        margin: 0,
        placeItems: "center",
        padding: "1.5rem",
        color: "#fff8ff",
        background: "radial-gradient(ellipse at 50% 0%, #482263, #140b25 72%)",
        fontFamily: "system-ui, sans-serif",
      }}>
        <main style={{
          width: "min(100%, 30rem)",
          padding: "2rem",
          border: "1px solid #553476",
          borderRadius: "1.25rem",
          background: "#1d1230",
          boxShadow: "0 18px 52px rgba(5, 2, 14, .38)",
          textAlign: "center",
        }} role="alert">
          <div aria-hidden="true" style={{ fontSize: "2rem" }}>🐾</div>
          <h1>Kitty needs a moment</h1>
          <p style={{ color: "#c3aed4", lineHeight: 1.6 }}>
            Kitty couldn't start this page. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: "2.75rem",
              padding: "0.55rem 1.1rem",
              border: 0,
              borderRadius: "999px",
              color: "#fff",
              background: "linear-gradient(135deg, #a64cff, #8429e6)",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
