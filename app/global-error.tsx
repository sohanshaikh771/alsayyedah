"use client";

import React, { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Critical global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF7F2",
          color: "#6B5B4E",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "420px",
            width: "100%",
            textAlign: "center",
            backgroundColor: "#F5EFE6",
            border: "1px solid #E8DCC8",
            borderRadius: "12px",
            padding: "32px 24px",
          }}
        >
          <h1 style={{ fontSize: "24px", margin: "0 0 12px", fontWeight: 500 }}>
            ALSayyedah
          </h1>
          <p style={{ fontSize: "14px", opacity: 0.8, lineHeight: 1.6, margin: "0 0 24px" }}>
            We experienced an unexpected error loading the store. Please reload to continue shopping.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              backgroundColor: "#6B5B4E",
              color: "#FAF7F2",
              border: "none",
              borderRadius: "6px",
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Reload Store
          </button>
        </div>
      </body>
    </html>
  );
}

