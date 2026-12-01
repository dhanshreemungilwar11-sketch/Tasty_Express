import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";

// Shared between pages so moving Home → Menu doesn't fetch the menu again.
let cache = null;
let inflight = null;

function fetchMenu() {
  inflight ??= api("/menu")
    .then((data) => (cache = data))
    .finally(() => (inflight = null));
  return inflight;
}

export function invalidateMenuCache() {
  cache = null;
}

/** Loads the public menu from the API, with loading and error states. */
export function useMenu() {
  const [data, setData] = useState(cache);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchMenu()
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!cache) load();
  }, [load]);

  const items = data?.items ?? [];
  return {
    items,
    // Unique categories, in the order they first appear on the menu
    categories: [...new Set(items.map((i) => i.category))],
    loading,
    error,
    retry: load,
  };
}
