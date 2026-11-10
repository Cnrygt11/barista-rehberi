// expo-sqlite/kv-store ve expo-localization için test durumu ve yardımcıları.
// jest.setup.ts sahte modülleri bu duruma bağlar; her testten sonra
// jest.setup.after.ts resetI18nMocks() çağırır.
type State = {
  stored: Map<string, string>;
  deviceLanguageCode: string | null;
};

const state: State = { stored: new Map(), deviceLanguageCode: "en" };

/** Cihaz dilini ayarlar (getLocales()[0].languageCode). null: dil bilgisi yok. */
export function setDeviceLanguage(code: string | null): void {
  state.deviceLanguageCode = code;
}

/** kv-store'daki "lang" değerini ayarlar. null: kayıt yok. Geçersiz değer de verilebilir. */
export function setStoredLang(value: string | null): void {
  if (value === null) state.stored.delete("lang");
  else state.stored.set("lang", value);
}

/** kv-store'daki "lang" değerini okur. */
export function getStoredLang(): string | null {
  return state.stored.get("lang") ?? null;
}

export function resetI18nMocks(): void {
  state.stored.clear();
  state.deviceLanguageCode = "en";
}

// jest.setup.ts tarafından kullanılan sahte modül gövdeleri.
export const kvStoreMock = {
  getItemSync: (key: string): string | null => state.stored.get(key) ?? null,
  setItemSync: (key: string, value: string): void => {
    state.stored.set(key, value);
  },
};

export const localizationMock = {
  getLocales: () =>
    state.deviceLanguageCode === null
      ? []
      : [{ languageCode: state.deviceLanguageCode }],
};
