import { useColorScheme } from "react-native";

/** Sistem temasını izler. Okunamıyorsa null. */
export function useSystemScheme(): "light" | "dark" | null {
  const scheme = useColorScheme();
  return scheme === "dark" || scheme === "light" ? scheme : null;
}
