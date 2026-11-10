import { act, renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import {
  getStoredLang,
  setDeviceLanguage,
  setKvReadThrows,
  setKvWriteThrows,
  setLocalesThrows,
  setStoredLang,
} from "@/test-utils/i18nMocks";
import { LanguageProvider, useLang } from "../LanguageProvider";

const wrapper = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>{children}</LanguageProvider>
);
const render = () => renderHook(() => useLang(), { wrapper });

test("kayıt yoksa cihaz dili kullanılır (tr)", async () => {
  setDeviceLanguage("tr");
  expect((await render()).result.current.lang).toBe("tr");
});

test("kayıt yoksa desteklenmeyen cihaz dili en olur", async () => {
  setDeviceLanguage("de");
  expect((await render()).result.current.lang).toBe("en");
});

test("cihaz dil bilgisi yoksa en olur", async () => {
  setDeviceLanguage(null);
  expect((await render()).result.current.lang).toBe("en");
});

test("kayıtlı dil cihaz dilinden önceliklidir ve ilk karede doğrudur", async () => {
  setDeviceLanguage("tr");
  setStoredLang("en");
  const { result } = await render();
  expect(result.current.lang).toBe("en");
  expect(result.current.t.tabs.kesfet).toBe("Discover");
});

test("bozuk kayıtlı değer cihaz diline döner ve silinmez", async () => {
  setDeviceLanguage("tr");
  setStoredLang("fr");
  expect((await render()).result.current.lang).toBe("tr");
  expect(getStoredLang()).toBe("fr");
});

test("setLang dili değiştirir, sözlüğü günceller ve kv'ye yazar", async () => {
  setDeviceLanguage("tr");
  const { result } = await render();
  expect(result.current.t.tabs.kesfet).toBe("Keşfet");
  await act(async () => result.current.setLang("en"));
  expect(result.current.lang).toBe("en");
  expect(result.current.t.tabs.kesfet).toBe("Discover");
  expect(getStoredLang()).toBe("en");
});

test("loc geçerli dile göre metin seçer", async () => {
  setStoredLang("en");
  const { result } = await render();
  expect(result.current.loc({ tr: "Süt", en: "Milk" })).toBe("Milk");
});

test("testler arasında durum sızmaz (başlangıç)", async () => {
  expect(getStoredLang()).toBeNull();
  expect((await render()).result.current.lang).toBe("en");
});

test("Provider dışında useLang hata verir", async () => {
  const spy = jest.spyOn(console, "error").mockImplementation(() => {});
  await expect(renderHook(() => useLang())).rejects.toThrow(/LanguageProvider/);
  spy.mockRestore();
});

test("kv okuması fırlatırsa cihaz diline düşer ve çökmez", async () => {
  setDeviceLanguage("tr");
  setKvReadThrows(true);
  expect((await render()).result.current.lang).toBe("tr");
});

test("getLocales fırlatırsa ve kayıt yoksa en açılır", async () => {
  setLocalesThrows(true);
  expect((await render()).result.current.lang).toBe("en");
});

test("kv yazması fırlatırsa setLang yine dili değiştirir", async () => {
  setDeviceLanguage("tr");
  const { result } = await render();
  setKvWriteThrows(true);
  await act(async () => result.current.setLang("en"));
  expect(result.current.lang).toBe("en");
  expect(result.current.t.tabs.kesfet).toBe("Discover");
});

test("fırlatma anahtarları testler arasında sızmaz", async () => {
  setDeviceLanguage("tr");
  expect((await render()).result.current.lang).toBe("tr");
  const { result } = await render();
  await act(async () => result.current.setLang("en"));
  expect(getStoredLang()).toBe("en");
});
