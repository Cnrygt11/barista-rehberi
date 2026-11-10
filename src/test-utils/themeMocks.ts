// src/theme/systemScheme için test durumu. jest.setup.ts sahte modülü bu depoya
// bağlar; jest.setup.after.ts her testten önce resetThemeMocks() çağırır.
import { useSyncExternalStore } from "react";

type SystemScheme = "light" | "dark" | null;

let current: SystemScheme = "light";
const listeners = new Set<() => void>();

/** Sistem temasını ayarlar. Abone bileşenler yeniden render edilir (act içinde çağır). */
export function setSystemScheme(s: SystemScheme): void {
  current = s;
  listeners.forEach((l) => l());
}

export function resetThemeMocks(): void {
  current = "light";
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// jest.setup.ts tarafından kullanılan sahte modül gövdesi.
export const systemSchemeMock = {
  useSystemScheme: (): SystemScheme =>
    useSyncExternalStore(subscribe, () => current),
};
