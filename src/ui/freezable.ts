import { type Context, createContext, useContext } from "react";

/**
 * Sekme sekme dondurulabilen bağlam (dil, tema). React 19'da bir bağlamın değeri değişince
 * o bağlamı kullanan her bileşen, araya giren aynı bağlamın sağlayıcısı değişmese bile çizilir.
 * Bu yüzden görünmeyen sekme kökteki bağlama hiç bağlanmaz:
 * - `Root`: kökteki sağlayıcının değeri (değişir).
 * - `Source`: okunacak bağlam nesnesi. Varsayılanı `Root`; sekme sarmalayıcısı kendine özel,
 *   sabit bir bağlam nesnesi verir ve değerini yalnızca sekme odaktayken günceller.
 * `use()` önce `Source`'u (değeri hiç değişmez), sonra gösterdiği bağlamı okur.
 */
export function createFreezableContext<T>() {
  const Root = createContext<T | null>(null);
  const Source = createContext<Context<T | null>>(Root);
  return {
    Root,
    Source,
    /** Bileşenin okuduğu değer (sekme içindeyse o sekmenin dondurulabilen değeri). */
    use: (): T | null => useContext(useContext(Source)),
    /** Kökteki güncel değer (yalnızca sekme sarmalayıcısı için). */
    useRoot: (): T | null => useContext(Root),
  };
}
