"use client";
// Catches errors in the root layout itself, so it needs its own <html> and <body>
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ padding: 40, fontFamily: "sans-serif" }}>
        <h1>Something went badly wrong</h1>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
