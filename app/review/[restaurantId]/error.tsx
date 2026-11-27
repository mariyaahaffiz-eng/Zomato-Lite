"use client";

import { useEffect } from "react";
import { LoadFailure } from "@/components/LoadFailure";

export default function ReviewError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <LoadFailure
      title="We couldn’t open the review form."
      message="Nothing you typed has been sent. Try again, or head back to the restaurant page — the reviews already there are unaffected."
      onRetry={reset}
    />
  );
}
