/**
 * Local app state for the prototype: who is looking (so gating can be felt), saves, and a toast.
 * Replaced by the API session and server state in later milestones.
 */
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { Person } from '@apex/core';

export type ViewerKind = 'creative' | 'brand' | 'fan';

type Session = {
  viewer: ViewerKind;
  setViewer: (v: ViewerKind) => void;
  /** Available dot: default audience is verified brands (decision 8). */
  showAvail: (p: Person) => boolean;
  /** Measurements: verified brands and agencies only (decision 3). */
  canSeeMeasurements: boolean;
  canRequestBooking: boolean;
  saved: Set<string>;
  toggleSave: (id: string) => boolean;
  autoFullscreen: boolean;
  setAutoFullscreen: (on: boolean) => void;
  passClaimed: boolean;
  claimPass: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [viewer, setViewer] = useState<ViewerKind>('creative');
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [autoFullscreen, setAutoFullscreen] = useState(true);
  const [passClaimed, setPassClaimed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const savedRef = useRef(saved);
  savedRef.current = saved;
  const toggleSave = useCallback((id: string) => {
    const next = new Set(savedRef.current);
    const nowSaved = !next.has(id);
    if (nowSaved) next.add(id);
    else next.delete(id);
    savedRef.current = next;
    setSaved(next);
    return nowSaved;
  }, []);

  const value = useMemo<Session>(
    () => ({
      viewer,
      setViewer,
      showAvail: (p) => viewer === 'brand' && p.availability === 'available',
      canSeeMeasurements: viewer === 'brand',
      canRequestBooking: viewer === 'brand',
      saved,
      toggleSave,
      autoFullscreen,
      setAutoFullscreen,
      passClaimed,
      claimPass: () => setPassClaimed(true),
      toast,
      showToast,
    }),
    [viewer, saved, toggleSave, autoFullscreen, passClaimed, toast, showToast],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession outside SessionProvider');
  return s;
}
