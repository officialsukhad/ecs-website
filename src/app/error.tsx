'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="glass glass-strong w-full max-w-md rounded-3xl p-9 text-center">
        <h1 className="text-2xl font-bold">Something stopped working</h1>
        <p className="mt-2 text-ink-2">Starting again usually fixes it.</p>
        <button type="button" className="button button-primary mt-6" onClick={reset}>
          Start again
        </button>
      </div>
    </main>
  );
}
