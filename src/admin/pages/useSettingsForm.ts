import { useState } from 'react';
import type { SingletonApi } from '../../content/types';
import { useFeedback } from '../feedback/feedbackContext';
import { errorText, useSingleton, useUnsavedChanges } from '../hooks';

/** Local editable copy of a settings document with dirty tracking and save. */
export function useSettingsForm<T>(source: SingletonApi<T>) {
  const { data, error, reload } = useSingleton(source);
  const { toast } = useFeedback();
  const [draft, setDraft] = useState<T | null>(null);
  const [saved, setSaved] = useState<T | null>(null);
  const [adopted, setAdopted] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);

  // Adopt freshly loaded data once (derived state, no effect needed). Compared
  // against `adopted`, not `saved`: after a save, `saved` is the server's reply,
  // and comparing with it would copy the stale first load back into the form.
  if (data && data !== adopted) {
    setAdopted(data);
    setSaved(data);
    setDraft(structuredClone(data));
  }

  const dirty = !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved);
  useUnsavedChanges(dirty);

  const save = async (validate?: (v: T) => string | null) => {
    if (!draft) return;
    const problem = validate?.(draft);
    if (problem) {
      toast(problem, 'error');
      return;
    }
    setSaving(true);
    try {
      const result = await source.update(draft);
      setSaved(result);
      setDraft(structuredClone(result));
      toast('Changes saved');
    } catch (e) {
      toast(errorText(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  const discard = () => saved && setDraft(structuredClone(saved));

  return { draft, setDraft, error, reload, dirty, saving, save, discard };
}
