// expo-sqlite/kv-store ve expo-localization için test durumu ve yardımcıları.
// jest.setup.ts sahte modülleri bu duruma bağlar; jest.setup.after.ts
// her testten önce (beforeEach) resetI18nMocks() çağırır.
type State = {
  stored: Map<string, string>;
  deviceLanguageCode: string | null;
  kvReadThrows: boolean;
  kvWriteThrows: boolean;
  localesThrows: boolean;
};

const state: State = {
  stored: new Map(),
  deviceLanguageCode: "en",
  kvReadThrows: false,
  kvWriteThrows: false,
  localesThrows: false,
};

/** kv-store okuması (getItemSync) fırlatsın mı. */
export function setKvReadThrows(on: boolean): void {
  state.kvReadThrows = on;
}

/** kv-store yazması (setItemSync) fırlatsın mı. */
export function setKvWriteThrows(on: boolean): void {
  state.kvWriteThrows = on;
}

/** getLocales() fırlatsın mı. */
export function setLocalesThrows(on: boolean): void {
  state.localesThrows = on;
}

/** Cihaz dilini ayarlar (getLocales()[0].languageCode). null: dil bilgisi yok. */
export function setDeviceLanguage(code: string | null): void {
  state.deviceLanguageCode = code;
}

/** kv-store'daki bir anahtarın değerini ayarlar. null: kayıt yok. Geçersiz değer de verilebilir. */
export function setStoredValue(key: string, value: string | null): void {
  if (value === null) state.stored.delete(key);
  else state.stored.set(key, value);
}

/** kv-store'daki bir anahtarın değerini okur. */
export function getStoredValue(key: string): string | null {
  return state.stored.get(key) ?? null;
}

/** kv-store'daki "lang" değerini ayarlar. null: kayıt yok. Geçersiz değer de verilebilir. */
export function setStoredLang(value: string | null): void {
  setStoredValue("lang", value);
}

/** kv-store'daki "lang" değerini okur. */
export function getStoredLang(): string | null {
  return getStoredValue("lang");
}

/** kv-store'daki "theme" değerini ayarlar. null: kayıt yok. Geçersiz değer de verilebilir. */
export function setStoredTheme(value: string | null): void {
  setStoredValue("theme", value);
}

/** kv-store'daki "theme" değerini okur. */
export function getStoredTheme(): string | null {
  return getStoredValue("theme");
}

export function resetI18nMocks(): void {
  state.stored.clear();
  state.deviceLanguageCode = "en";
  state.kvReadThrows = false;
  state.kvWriteThrows = false;
  state.localesThrows = false;
}

// jest.setup.ts tarafından kullanılan sahte modül gövdeleri.
export const kvStoreMock = {
  getItemSync: (key: string): string | null => {
    if (state.kvReadThrows) throw new Error("kv read failed");
    return state.stored.get(key) ?? null;
  },
  setItemSync: (key: string, value: string): void => {
    if (state.kvWriteThrows) throw new Error("kv write failed");
    state.stored.set(key, value);
  },
  getAllKeysSync: (): string[] => {
    if (state.kvReadThrows) throw new Error("kv read failed");
    return [...state.stored.keys()];
  },
};

export const localizationMock = {
  getLocales: () => {
    if (state.localesThrows) throw new Error("getLocales failed");
    return state.deviceLanguageCode === null
      ? []
      : [{ languageCode: state.deviceLanguageCode }];
  },
};
