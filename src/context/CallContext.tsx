'use client';

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CallSession, CallState, IDLE_STATE } from '@/lib/callSession';

interface CallContextType extends CallState {
  radiusKm: number;
  setRadiusKm: (radiusKm: number) => void;
  findPartner: () => void;
  /** Cancels the search or hangs up, and returns to idle. */
  leave: () => void;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

/** Lives in the protected layout, so the session survives moving between its pages. */
export const CallProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<CallState>(IDLE_STATE);
  const [radiusKm, setRadiusKm] = useState(10);
  const session = useRef<CallSession | null>(null);

  const leave = useCallback(() => {
    session.current?.dispose();
    session.current = null;
    setState(IDLE_STATE);
  }, []);

  const findPartner = useCallback(() => {
    leave();
    session.current = new CallSession(setState);
    session.current.start(radiusKm);
  }, [leave, radiusKm]);

  useEffect(() => () => session.current?.dispose(), []);

  const value = useMemo(
    () => ({ ...state, radiusKm, setRadiusKm, findPartner, leave }),
    [state, radiusKm, findPartner, leave]
  );

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>;
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (context === undefined) {
    throw new Error('useCall must be used within a CallProvider');
  }
  return context;
};
