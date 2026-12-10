"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const PAGES = "pages-v1";
const ASSETS = "assets-v1";
const SAVED_KEY = "offline:savedAt";

const subscribe = () => () => {};
const supported = () => "serviceWorker" in navigator && "caches" in window;

/** Registers the service worker and offers to save every page for offline reading. */
export function OfflineSupport() {
  const canUse = useSyncExternalStore(subscribe, supported, () => false);
  const stored = useSyncExternalStore(subscribe, () => localStorage.getItem(SAVED_KEY), () => null);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const savedAt = justSaved ?? stored;
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!canUse || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
  }, [canUse]);

  if (!canUse) return null;

  const saveAll = async () => {
    setError(false);
    try {
      const xml = await (await fetch("/sitemap.xml")).text();
      const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
      paths.push("/search-index.json", "/questions.json");
      for (const p of [...paths]) if (p.startsWith("/questions/")) paths.push(p.replace("/questions/", "/answers/"));
      const pages = await caches.open(PAGES);
      const assets = await caches.open(ASSETS);
      const seen = new Set<string>();
      let done = 0;
      setProgress({ done, total: paths.length });
      for (const p of paths) {
        const res = await fetch(p);
        if (res.ok) {
          const copy = res.clone();
          await pages.put(p, res);
          if (!p.endsWith(".json") && !p.startsWith("/answers/")) {
            const html = await copy.text();
            const files = [...html.matchAll(/\/_next\/static\/[^"'\s)]+/g)].map((m) => m[0]);
            const fresh = files.filter((f) => !seen.has(f));
            fresh.forEach((f) => seen.add(f));
            await Promise.all(fresh.map((f) => assets.add(f).catch(() => undefined)));
          }
        }
        done += 1;
        setProgress({ done, total: paths.length });
      }
      const when = new Date().toLocaleDateString("en-CA");
      localStorage.setItem(SAVED_KEY, when);
      setJustSaved(when);
    } catch {
      setError(true);
    } finally {
      setProgress(null);
    }
  };

  return (
    <p className="mt-2">
      {progress ? (
        <span role="status">
          Saving pages for offline reading: {progress.done} of {progress.total}…
        </span>
      ) : (
        <>
          <button type="button" onClick={saveAll} className="text-learn underline underline-offset-2">
            {savedAt ? "Update offline copy" : "Save all pages for offline reading"}
          </button>
          {savedAt ? <span> (last saved {savedAt})</span> : null}
          {error ? <span role="alert"> Saving stopped: check your connection and try again.</span> : null}
        </>
      )}
    </p>
  );
}
