"use client";

import { useEffect } from "react";
import { LoadFailure } from "@/components/LoadFailure";

export default function RestaurantError({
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
      title="We couldn’t open this restaurant."
      message="The page asked the database for one place and did not get an answer. This is usually temporary — try again, or browse the full list."
      onRetry={reset}
    />
  );
}
