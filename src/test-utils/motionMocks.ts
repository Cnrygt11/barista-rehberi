// src/animation/reducedMotion için test durumu. jest.setup.ts sahte modülü bu
// depoya bağlar; jest.setup.after.ts her testten önce resetMotionMocks() çağırır.
import { useSyncExternalStore } from "react";

let reduced = false;
const listeners = new Set<() => void>();

/** Telefonun "Animasyonları kaldır" ayarı. Abone bileşenler yeniden render edilir (act içinde çağır). */
export function setReducedMotion(on: boolean): void {
  reduced = on;
  listeners.forEach((l) => l());
}

export function resetMotionMocks(): void {
  reduced = false;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// jest.setup.ts tarafından kullanılan sahte modül gövdesi.
export const reducedMotionMock = {
  useReduceMotion: (): boolean => useSyncExternalStore(subscribe, () => reduced),
};
