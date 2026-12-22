"use client";

import { useEffect, useState } from "react";

const KEY = "ceg-analytics-consent";

export function ConsentAnalytics({ gaId }: { gaId: string }) {
  const [choice, setChoice] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    const timer = window.setTimeout(() => setChoice(stored ?? "unknown"), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (choice !== "granted" || !gaId) return;
    const script = document.createElement("script");
    script.src = "/analytics.js";
    script.dataset.id = gaId;
    script.async = true;
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [choice, gaId]);

  if (!gaId || choice === null || choice === "granted" || choice === "denied") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper p-4 shadow-lg" role="dialog" aria-label="Analytics consent">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm">
          Analytics stays off until you allow it. We use it to see which pages help people request a design. See the privacy page for what an enquiry stores.
        </p>
        <div className="flex gap-2">
          <button type="button" className="border border-line px-3 py-2 text-sm" onClick={() => store("denied", setChoice)}>
            Refuse
          </button>
          <button type="button" className="bg-ink px-3 py-2 text-sm text-paper" onClick={() => store("granted", setChoice)}>
            Allow analytics
          </button>
        </div>
      </div>
    </div>
  );
}

function store(value: "granted" | "denied", setChoice: (value: string) => void) {
  window.localStorage.setItem(KEY, value);
  setChoice(value);
}
