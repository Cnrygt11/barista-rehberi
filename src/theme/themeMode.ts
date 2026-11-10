export type ThemeMode = "system" | "light" | "dark";
export type Scheme = "light" | "dark";

const MODES: readonly ThemeMode[] = ["system", "light", "dark"];

/** kv-store'dan okunan değeri doğrular. Geçersiz ya da boşsa null. */
export function parseStoredThemeMode(
  value: string | null | undefined,
): ThemeMode | null {
  return MODES.find((m) => m === value) ?? null;
}

/** Modu gerçek şemaya çevirir. Sistem değeri "dark" değilse "light". */
export function resolveScheme(
  mode: ThemeMode,
  system: Scheme | null | undefined,
): Scheme {
  if (mode === "system") return system === "dark" ? "dark" : "light";
  return mode;
}
