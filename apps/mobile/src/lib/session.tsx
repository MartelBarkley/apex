/**
 * Local app state for the prototype: who is looking (persona plus a Verified switch, so the two
 * protections can be felt), saves, and a toast.
 * Replaced by the API session and server state in later milestones.
 */
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { canPostGigs as canPostGigsRule, canSeeMeasurements, mock, showAvailTo, type Person, type PersonaKey } from '@apex/core';

type Session = {
  persona: PersonaKey;
  setPersona: (k: PersonaKey) => void;
  /** Prototype switch: is the current persona verified? Resets to the persona's own value on switch. */
  verified: boolean;
  setVerified: (v: boolean) => void;
  /** Who is looking. Replaces the fixed mock.me. */
  me: Person;
  following: string[];
  /** Available dot, shown to the audience the person chose (default everyone). */
  showAvail: (p: Person) => boolean;
  /** Measurements: the model, verified brands and agencies, and anyone the model shared with. */
  canSeeMeasurementsOf: (p: Person) => boolean;
  /** Posting gigs needs verification. */
  canPostGigs: boolean;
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
  const [persona, setPersonaState] = useState<PersonaKey>('miami');
  const [verified, setVerified] = useState<boolean>(mock.people[mock.PERSONAS.miami].verified === true);
  const setPersona = useCallback((k: PersonaKey) => {
    setPersonaState(k);
    setVerified(mock.people[mock.PERSONAS[k]].verified === true);
  }, []);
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

  const value = useMemo<Session>(() => {
    const me: Person = { ...mock.people[mock.PERSONAS[persona]], verified };
    return {
      persona,
      setPersona,
      verified,
      setVerified,
      me,
      following: mock.followingOf(me.handle),
      showAvail: (p) => showAvailTo(me, p),
      canSeeMeasurementsOf: (p) => canSeeMeasurements(me, p, mock.measurementShares(p.handle)),
      canPostGigs: canPostGigsRule(me),
      saved,
      toggleSave,
      autoFullscreen,
      setAutoFullscreen,
      passClaimed,
      claimPass: () => setPassClaimed(true),
      toast,
      showToast,
    };
  }, [persona, setPersona, verified, saved, toggleSave, autoFullscreen, passClaimed, toast, showToast]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useSession outside SessionProvider');
  return s;
}
