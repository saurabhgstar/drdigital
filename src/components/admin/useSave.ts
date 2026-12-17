'use client';
import { useEffect, useState } from 'react';

/** Shared save helper for CMS editors, plus a warning when leaving with unsaved changes. */
export function useSave() {
  const [state, setState] = useState<{ busy: boolean; msg: string; err: string; dirty: boolean }>({ busy: false, msg: '', err: '', dirty: false });
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [state.dirty]);
  async function save(payload: unknown) {
    setState((s) => ({ ...s, busy: true, msg: '', err: '' }));
    try {
      const r = await fetch('/api/admin/cms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not save. Please try again.');
      setState({ busy: false, msg: 'Saved. Changes are live on the website.', err: '', dirty: false });
      return j;
    } catch (e: any) {
      setState((s) => ({ ...s, busy: false, err: e.message }));
      return null;
    }
  }
  const touch = () => setState((s) => (s.dirty && !s.msg ? s : { ...s, dirty: true, msg: '' }));
  return { ...state, save, touch };
}
