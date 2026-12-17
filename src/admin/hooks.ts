import { useCallback, useEffect, useState } from 'react';
import type { CollectionApi, Entity, SingletonApi } from '../content/types';

const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

/** Load a collection and keep it in local state. */
export function useCollection<T extends Entity>(source: CollectionApi<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    source
      .list()
      .then((rows) => {
        if (!alive) return;
        setItems(rows);
        setError(null);
      })
      .catch((e) => alive && setError(errorText(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [source, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { items, setItems, loading, error, reload };
}

/** Load a single settings document (home content, site settings). */
export function useSingleton<T>(source: SingletonApi<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    source
      .get()
      .then((d) => {
        if (!alive) return;
        setData(d);
        setError(null);
      })
      .catch((e) => alive && setError(errorText(e)));
    return () => {
      alive = false;
    };
  }, [source, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}

/* ── Unsaved-changes guard ───────────────────────────────────────── */

let hasUnsavedChanges = false;

/** True if the user agreed to leave (or there was nothing to lose). */
export function confirmLeave() {
  if (!hasUnsavedChanges) return true;
  const ok = window.confirm('You have unsaved changes. Leave this page and lose them?');
  if (ok) hasUnsavedChanges = false;
  return ok;
}

export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    hasUnsavedChanges = dirty;
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      hasUnsavedChanges = false;
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [dirty]);
}

export { errorText };
