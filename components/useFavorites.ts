"use client";

import { useCallback, useEffect, useState } from "react";
import {
  readFavorites,
  subscribeToFavorites,
  toggleFavorite,
} from "@/lib/favorites";

/**
 * One source of truth for saved restaurants in the browser.
 *
 * The first render is always empty so server HTML and client HTML agree, then
 * localStorage is read in an effect. That avoids hydration mismatches without
 * hiding the feature behind a full page reload.
 */
export function useFavorites() {
  const [ids, setIds] = useState<number[]>([]);

  useEffect(() => {
    setIds(readFavorites());

    return subscribeToFavorites(() => {
      setIds(readFavorites());
    });
  }, []);

  const toggle = useCallback((id: number) => {
    setIds(toggleFavorite(id));
  }, []);

  return { ids, toggle };
}
