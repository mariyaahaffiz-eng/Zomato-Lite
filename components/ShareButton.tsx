"use client";

import { useEffect, useRef, useState } from "react";
import { ShareIcon } from "@/components/Icons";

type ShareStatus = "idle" | "copied" | "error";

/**
 * Uses the native share sheet where it exists (phones, Safari), and falls back
 * to copying the link. The message is announced politely and clears itself, so
 * it does not become permanent page text.
 */
export function ShareButton({ title, text }: { title: string; text: string }) {
  const [status, setStatus] = useState<ShareStatus>("idle");
  const timeout = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeout.current !== null) window.clearTimeout(timeout.current);
    };
  }, []);

  function announce(next: ShareStatus) {
    setStatus(next);
    if (timeout.current !== null) window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setStatus("idle"), 4000);
  }

  async function handleShare() {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        // Closing the share sheet is not a failure; anything else falls back.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      announce("copied");
    } catch {
      announce("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 text-small font-semibold text-ink transition-colors hover:bg-surface-muted"
      >
        <ShareIcon className="h-4 w-4" />
        Share
        <span className="sr-only"> {title}</span>
      </button>
      <p aria-live="polite" className="text-small text-muted">
        {status === "copied"
          ? "Link copied."
          : status === "error"
            ? "Couldn’t copy — the address is in your browser bar."
            : ""}
      </p>
    </>
  );
}
