import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";

/**
 * Hızlı çift dokunmada ekranı iki kez açmayan açıcı: ilk açmadan sonra ekran yeniden odak alana
 * (geri dönülene) kadar sonraki çağrılar yok sayılır. Dönen fonksiyon sabittir (memo'lu kartlar için).
 */
export function useOpenOnce(open: (id: string) => void): (id: string) => void {
  const busy = useRef(false);
  useFocusEffect(
    useCallback(() => {
      busy.current = false;
    }, []),
  );
  return useCallback(
    (id: string) => {
      if (busy.current) return;
      busy.current = true;
      open(id);
    },
    [open],
  );
}
