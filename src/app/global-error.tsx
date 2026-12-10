"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: "#f2f5f9",
          color: "#1a2847",
          font: "17px/1.6 system-ui, sans-serif",
        }}
      >
        <title>Something went wrong · Interview Prep Notebook</title>
        <main style={{ maxWidth: "36rem", padding: "2rem" }}>
          <h1 style={{ fontSize: "2rem", lineHeight: 1.2, margin: "0 0 1rem" }}>The site failed to load</h1>
          <p style={{ color: "#4a5876" }}>
            Your progress is safe: it’s stored in this browser. Try again, and if it keeps failing, reload the page.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: "1rem",
              padding: "0.6rem 1.1rem",
              borderRadius: 6,
              border: 0,
              background: "#1a2847",
              color: "#f2f5f9",
              font: "inherit",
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
