"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="max-w-[65ch] space-y-5">
      <h1 className="font-display text-4xl font-bold tracking-tight">This page failed to load</h1>
      <p className="text-lg text-ink-soft">
        Your progress is safe: it’s stored in this browser, not on the page. Try loading the page again. If it keeps
        failing, go back to the home page and open it from there.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-md bg-ink px-4 py-2 font-semibold text-paper hover:opacity-90"
        >
          Load the page again
        </button>
        <Link href="/" className="rounded-md border border-rule px-4 py-2 font-semibold hover:bg-rule-soft">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
