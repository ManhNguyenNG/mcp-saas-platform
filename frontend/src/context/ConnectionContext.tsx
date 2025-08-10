import React, { createContext, useContext } from 'react';

export type ConnectionState =
  | { active: false }
  | { active: true; sourceNodeId: string; sourcePortId: string; pointerX: number; pointerY: number };

export type ConnectionContextValue = {
  state: ConnectionState;
  begin: (sourceNodeId: string, sourcePortId: string) => void;
  updatePointer: (x: number, y: number) => void;
  tryComplete: (targetNodeId: string, targetPortId: string) => void;
  cancel: () => void;
};

const Ctx = createContext<ConnectionContextValue | null>(null);

export function useConnection() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useConnection must be used within ConnectionProvider');
  return ctx;
}

export function ConnectionProvider({ value, children }: { value: ConnectionContextValue; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
