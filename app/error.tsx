"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main style={{ margin: "15vh auto", maxWidth: 672, padding: 20 }}>
      <h1>Portfolio unavailable</h1>
      <p>Couldn’t load the portfolio. Please try again.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
