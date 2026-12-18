import kv from "expo-sqlite/kv-store";
import { AppState } from "react-native";

import { progressOf } from "@/domain/progress";
import { EMPTY_USER_STATE, serializeUserState } from "@/domain/userState";
import { parseStoredUserState } from "@/test-utils/storedState";
import { getStoredValue, setKvReadThrows, setKvWriteThrows, setStoredValue } from "@/test-utils/i18nMocks";

import { flushUserStore, hydrateUserStore, useUserStore, WRITE_DELAY_MS } from "../userStore";

const stored = () => parseStoredUserState(getStoredValue("user-state"));

// B7: envanter ve liste değişiklikleri toplanıp tek yazımla, "Yaptım!" kaydı hemen yazılır;
// arka plana geçişte bekleyen yazım yapılır.
describe("yazım zamanlaması", () => {
  const appStateListener = () =>
    (AppState.addEventListener as jest.Mock).mock.calls.find(([type]) => type === "change")![1] as (s: string) => void;
  let writes: jest.SpyInstance;
  beforeEach(() => {
    jest.useFakeTimers();
    writes = jest.spyOn(kv, "setItemSync");
  });
  afterEach(() => {
    writes.mockRestore();
    jest.useRealTimers();
  });

  test("hızlı ardışık değişiklikler tek yazıma iner, son durum yazılır", () => {
    useUserStore.getState().toggleInventory("sut");
    useUserStore.getState().toggleInventory("buz");
    useUserStore.getState().addMissing(["krema"]);
    expect(writes).not.toHaveBeenCalled();
    jest.advanceTimersByTime(WRITE_DELAY_MS);
    expect(writes).toHaveBeenCalledTimes(1);
    expect(stored().inventory.ids).toEqual(["sut", "buz"]);
    expect(stored().shoppingList.items).toEqual([{ itemId: "krema", checked: false }]);
  });

  test("arka plana geçişte bekleyen yazım hemen yapılır", () => {
    useUserStore.getState().toggleInventory("sut");
    appStateListener()("background");
    expect(writes).toHaveBeenCalledTimes(1);
    expect(stored().inventory.ids).toEqual(["sut"]);
    jest.advanceTimersByTime(WRITE_DELAY_MS);
    expect(writes).toHaveBeenCalledTimes(1); // ikinci yazım yok
  });

  test("geçici yazma hatasından sonra arka plana geçişte son kayıt korunur", () => {
    setKvWriteThrows(true);
    const record = useUserStore.getState().complete("latte", "makine");
    setKvWriteThrows(false);
    appStateListener()("background");
    hydrateUserStore();
    expect(useUserStore.getState().completions).toEqual([record]);
  });

  test("ön plana dönüş yazım yapmaz", () => {
    appStateListener()("active");
    expect(writes).not.toHaveBeenCalled();
  });

  test("gecikmeli yazım hata verirse son durum bir kez daha denenir", () => {
    setKvWriteThrows(true);
    useUserStore.getState().toggleInventory("sut");
    jest.advanceTimersByTime(WRITE_DELAY_MS);
    setKvWriteThrows(false);
    jest.advanceTimersByTime(WRITE_DELAY_MS);
    expect(stored().inventory.ids).toEqual(["sut"]);
    expect(writes).toHaveBeenCalledTimes(2);
  });

  test("sürekli hatada sonsuz deneme olmaz, arka plana geçişte yeniden yazılır", () => {
    setKvWriteThrows(true);
    useUserStore.getState().complete("latte", "makine");
    jest.advanceTimersByTime(10 * WRITE_DELAY_MS);
    expect(writes).toHaveBeenCalledTimes(2);
    setKvWriteThrows(false);
    appStateListener()("background");
    expect(stored().completions).toHaveLength(1);
  });

  test("saat geri alınınca kısa yöntem eski XP'yi düşürmez", () => {
    jest.setSystemTime(2000);
    for (let i = 0; i < 6; i++) useUserStore.getState().complete("latte", "moka");
    const xp = progressOf(stored().completions).totalXp;
    jest.setSystemTime(1000);
    const last = useUserStore.getState().complete("latte", "makine");
    hydrateUserStore();
    const after = useUserStore.getState().completions;
    expect(progressOf(after).totalXp).toBe(xp);
    expect(after.at(-1)).toEqual(last);
  });

  test("'Yaptım!' kaydı beklemeden yazılır", () => {
    useUserStore.getState().toggleInventory("sut");
    useUserStore.getState().complete("latte", "makine");
    expect(writes).toHaveBeenCalledTimes(1);
    expect(stored().completions.map((c) => c.recipeId)).toEqual(["latte"]);
    expect(stored().inventory.ids).toEqual(["sut"]); // bekleyen envanter de aynı yazımda
  });

  test("yeniden yükleme bekleyen değişikliği düşürmez", () => {
    useUserStore.getState().toggleInventory("sut");
    hydrateUserStore();
    expect(useUserStore.getState().inventory.ids).toEqual(["sut"]);
  });
});

test("açılışta kayıt okunur", () => {
  setStoredValue(
    "user-state",
    serializeUserState({
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
      inventory: { ids: ["sut"], updatedAt: 3 },
      shoppingList: { items: [{ itemId: "buz", checked: false }], updatedAt: 4 },
      completions: [
        { id: "a", recipeId: "french-press", methodId: "press", at: 1 },
        { id: "b", recipeId: "latte", methodId: "makine", at: 2 },
      ],
    }),
  );
  hydrateUserStore();
  expect(useUserStore.getState().inventory.ids).toEqual(["sut"]);
  expect(useUserStore.getState().shoppingList.items).toEqual([{ itemId: "buz", checked: false }]);
  expect(useUserStore.getState().completions.map((c) => c.id)).toEqual(["a", "b"]);
});

test("complete kaydı ekler, döner ve kaydeder", () => {
  const record = useUserStore.getState().complete("latte", "makine");
  // Yeni rozetler kayıt anında kayda dondurulur (latte Yol'da sıradaki değil: bonus yok).
  expect(record).toEqual({
    id: expect.stringMatching(/^uuid-/),
    recipeId: "latte",
    methodId: "makine",
    at: expect.any(Number),
    // Aromalı tarifte aroma verilmezse ilk aroma kaydedilir.
    aroma: "sade",
    steps: 3,
    badges: ["ilk-fincan", "sutlu-severler"],
  });
  expect(useUserStore.getState().completions).toEqual([record]);
  expect(stored().completions).toEqual([record]);
});

test("her işlem kaydedilir", () => {
  const store = useUserStore.getState();
  store.toggleInventory("sut");
  flushUserStore();
  expect(stored().inventory.ids).toEqual(["sut"]);

  useUserStore.getState().addMissing(["buz", "krema"]);
  useUserStore.getState().toggleChecked("buz");
  flushUserStore();
  expect(stored().shoppingList.items).toEqual([
    { itemId: "buz", checked: true },
    { itemId: "krema", checked: false },
  ]);

  useUserStore.getState().moveCheckedToInventory();
  flushUserStore();
  expect(stored().inventory.ids).toEqual(["sut", "buz"]);

  useUserStore.getState().toggleChecked("krema");
  useUserStore.getState().clearChecked();
  flushUserStore();
  expect(stored().shoppingList.items).toEqual([]);
});

test("yazma hatası yutulur, durum güncellenir", () => {
  setKvWriteThrows(true);
  expect(() => useUserStore.getState().toggleInventory("sut")).not.toThrow();
  expect(() => flushUserStore()).not.toThrow();
  hydrateUserStore();
  expect(useUserStore.getState().inventory.ids).toEqual(["sut"]);
  setKvWriteThrows(false);
});

test("okuma hatasından sonraki ilk işlem kayıtlı geçmişi silmez, birleştirir", () => {
  useUserStore.getState().complete("latte", "makine");
  const old = useUserStore.getState().completions[0];
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  const fresh = useUserStore.getState().complete("espresso", "makine");
  const ids = stored().completions.map((x) => x.id);
  expect(ids).toHaveLength(2);
  expect(ids).toEqual(expect.arrayContaining([old.id, fresh.id]));
  expect(useUserStore.getState().completions).toHaveLength(2);
});

// F1: okuma hatasından sonraki dokunuş kayıttaki tam envanteri ve listeyi ezmez.
test("okuma hatasından sonraki favori değişikliği kayıttaki favorileri korur", () => {
  setStoredValue(
    "user-state",
    serializeUserState({ ...EMPTY_USER_STATE, favorites: { ids: ["espresso"], updatedAt: 5 } }),
  );
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  useUserStore.getState().toggleFavorite("latte");
  expect(useUserStore.getState().favorites.ids).toEqual(["espresso", "latte"]);
  flushUserStore();
  expect(stored().favorites.ids).toEqual(["espresso", "latte"]);
});

test("okuma hatasından sonraki işaretleme kayıttaki envanter ve listeyi korur", () => {
  setStoredValue(
    "user-state",
    serializeUserState({
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
      inventory: { ids: ["sut", "buz", "krema"], updatedAt: 5 },
      shoppingList: { items: [{ itemId: "seker", checked: false }], updatedAt: 6 },
      completions: [],
    }),
  );
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  useUserStore.getState().toggleInventory("tonik");
  useUserStore.getState().addMissing(["kakao"]);
  expect(useUserStore.getState().inventory.ids).toEqual(["sut", "buz", "krema", "tonik"]);
  flushUserStore();
  expect(stored().inventory.ids).toEqual(["sut", "buz", "krema", "tonik"]);
  expect(stored().shoppingList.items.map((i) => i.itemId)).toEqual(["seker", "kakao"]);
});

// İnceleme R2: okuma hatasından sonraki "Yaptım!" kaydı gerçek geçmişe göre damgalanır.
test("okuma hatasından sonraki kayıt, okunan geçmişe göre damgalanır", () => {
  setStoredValue(
    "user-state",
    serializeUserState({
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
      inventory: { ids: [], updatedAt: 0 },
      shoppingList: { items: [], updatedAt: 0 },
      completions: [{ id: "eski", recipeId: "french-press", methodId: "press", at: 1, stop: true }],
    }),
  );
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  // Boş geçmişe göre French Press Yol'da sıradaki olurdu; gerçekte durak çoktan tamamlanmış.
  const record = useUserStore.getState().complete("french-press", "press");
  expect(record.bonus).toBeUndefined();
  expect(useUserStore.getState().completions.map((x) => x.id)).toEqual(["eski", record.id]);
});

// Bağımsız inceleme 1: kurtarma da başarısızsa geçmiş bilinmiyor; kazanım damgalanmaz.
test("complete yöntemin adım sayısını kayda yazar", () => {
  expect(useUserStore.getState().complete("latte", "moka").steps).toBe(5);
});

test("complete seçilen aromayı ve aromalı yöntemin adım sayısını yazar", () => {
  const record = useUserStore.getState().complete("latte", "makine", "vanilya");
  expect(record).toMatchObject({ aroma: "vanilya", steps: 4 });
  expect(stored().completions[0]).toMatchObject({ aroma: "vanilya", steps: 4 });
  // İlk yapış: adım × 10.
  expect(progressOf(useUserStore.getState().completions).totalXp).toBe(40);
});

test("aromasız tarifin kaydında aroma alanı yok", () => {
  expect(useUserStore.getState().complete("espresso", "makine")).not.toHaveProperty("aroma");
  // code-review: tarifte olmayan aroma kayda yazılmaz.
  expect(useUserStore.getState().complete("espresso", "makine", "vanilya")).not.toHaveProperty("aroma");
  expect(useUserStore.getState().complete("latte", "makine", "yok")).not.toHaveProperty("aroma");
});

test("katalogda olmayan tarifin kaydında steps yok", () => {
  expect(useUserStore.getState().complete("yok", "x").steps).toBeUndefined();
});

test("okuma hâlâ hata verirken Yaptım! kaydı damgasız eklenir", () => {
  setKvReadThrows(true);
  hydrateUserStore();
  const record = useUserStore.getState().complete("french-press", "press");
  expect(record.bonus).toBeUndefined();
  expect(record.badges).toBeUndefined();
  // Adım sayısı geçmişe bağlı değil: okuma hatasında da yazılır.
  expect(record.steps).toBe(5);
  setKvReadThrows(false);
});

// Bağımsız inceleme 2: yedek yazılamazsa tanınmayan kayıt ezilmez; yedek alınınca yazılır.
test("tanınmayan kaydın yedeği yazılamazsa ana kayıt ezilmez", () => {
  setStoredValue("user-state", "{");
  setKvWriteThrows(true);
  hydrateUserStore();
  setKvWriteThrows(false);
  setKvReadThrows(true); // kurtarma henüz okuyamıyor
  useUserStore.getState().toggleInventory("sut");
  flushUserStore();
  expect(getStoredValue("user-state")).toBe("{");
  setKvReadThrows(false);
  useUserStore.getState().toggleInventory("buz"); // kurtarma: önce yedek, sonra yazım
  flushUserStore();
  expect(getStoredValue("user-state-yedek")).toBe("{");
  expect(stored().inventory.ids).toEqual(["sut", "buz"]);
});

test("okuma hâlâ hata verirken yazılmaz, kayıt korunur", () => {
  useUserStore.getState().complete("latte", "makine");
  setKvReadThrows(true);
  hydrateUserStore();
  useUserStore.getState().complete("espresso", "makine");
  setKvReadThrows(false);
  expect(stored().completions.map((x) => x.recipeId)).toEqual(["latte"]);
});

test("okuma hatasında boş durum, kayıt ezilmez", () => {
  useUserStore.getState().toggleInventory("sut");
  setKvReadThrows(true);
  hydrateUserStore();
  expect(useUserStore.getState().inventory.ids).toEqual([]);
  setKvReadThrows(false);
  expect(stored().inventory.ids).toEqual(["sut"]);
});

// F2: tanınmayan kayıt (bozuk JSON ya da bilinmeyen sürüm) ilk yazımda ezilmeden önce yedeğe alınır.
describe("tanınmayan kayıt", () => {
  test.each([
    ["bozuk JSON", '{"v":3,"completions":[{"id"'],
    ["bilinmeyen sürüm", JSON.stringify({ v: 9, completions: [{ id: "a" }] })],
  ])("%s: yedeğe alınır, uygulama boş durumla devam eder", (_name, raw) => {
    setStoredValue("user-state", raw);
    hydrateUserStore();
    expect(getStoredValue("user-state-yedek")).toBe(raw);
    expect(useUserStore.getState().completions).toEqual([]);
    useUserStore.getState().toggleInventory("sut");
    flushUserStore();
    expect(stored().inventory.ids).toEqual(["sut"]);
    expect(getStoredValue("user-state-yedek")).toBe(raw);
  });

  test("var olan yedeğin üstüne yazılmaz; farklı ikinci kayıt ayrı anahtara yedeklenir", () => {
    setStoredValue("user-state-yedek", "ilk");
    setStoredValue("user-state", "{");
    jest.spyOn(Date, "now").mockReturnValue(1234);
    hydrateUserStore();
    jest.restoreAllMocks();
    expect(getStoredValue("user-state-yedek")).toBe("ilk");
    expect(getStoredValue("user-state-yedek-1234")).toBe("{");
  });

  // Aşama sonu incelemesi: yalnızca gezinen kullanıcıda ana kayıt değişmez; her açılışta yeni kopya olmamalı.
  test("farklı bir yedek varken aynı tanınmayan kayıt her açılışta yeniden yedeklenmez", () => {
    setStoredValue("user-state-yedek", "A");
    setStoredValue("user-state", "{");
    const now = jest.spyOn(Date, "now");
    now.mockReturnValue(1);
    hydrateUserStore();
    now.mockReturnValue(2);
    hydrateUserStore();
    now.mockRestore();
    expect(getStoredValue("user-state-yedek-1")).toBe("{");
    expect(getStoredValue("user-state-yedek-2")).toBeNull();
  });

  test("aynı tanınmayan kayıt ikinci kez yedeklenmez", () => {
    setStoredValue("user-state-yedek", "{");
    setStoredValue("user-state", "{");
    const writes = jest.spyOn(jest.requireMock<{ default: { setItemSync: () => void } }>("expo-sqlite/kv-store").default, "setItemSync");
    hydrateUserStore();
    expect(writes).not.toHaveBeenCalled();
    writes.mockRestore();
  });

  test("geçerli ya da hiç olmayan kayıt yedeklenmez", () => {
    hydrateUserStore();
    setStoredValue("user-state", serializeUserState({ ...useUserStore.getState(), completions: [] }));
    hydrateUserStore();
    expect(getStoredValue("user-state-yedek")).toBeNull();
  });
});

test("atlanan sıradaki durak bonusu bir sonrakine kaydırır", () => {
  useUserStore.getState().setSkipped("french-press", true);
  expect(useUserStore.getState().complete("espresso", "makine").bonus).toBe(true);
});

test("seçilenleri mutfağa gönderme kaydedilir", () => {
  useUserStore.getState().addMissing(["sut", "buz"]);
  useUserStore.getState().toggleChecked("sut");
  useUserStore.getState().moveCheckedToInventory();
  flushUserStore();
  expect(stored().inventory.ids).toContain("sut");
  expect(stored().shoppingList.items.map((i) => i.itemId)).toEqual(["buz"]);
});

test("durak atlama ve geri alma kaydedilir", () => {
  useUserStore.getState().setSkipped("latte", true);
  expect(useUserStore.getState().skipped.ids).toEqual(["latte"]);
  const once = useUserStore.getState().skipped;
  useUserStore.getState().setSkipped("latte", true);
  expect(useUserStore.getState().skipped).toBe(once); // değişiklik yok: aynı nesne, yazım yok
  flushUserStore();
  expect(stored().skipped.ids).toEqual(["latte"]);
  useUserStore.getState().setSkipped("latte", false);
  flushUserStore();
  expect(stored().skipped.ids).toEqual([]);
});

test("okuma hatasından sonraki atlama kayıttaki atlamaları korur", () => {
  setStoredValue("user-state", serializeUserState({ ...EMPTY_USER_STATE, skipped: { ids: ["v60"], updatedAt: 5 } }));
  setKvReadThrows(true);
  hydrateUserStore();
  setKvReadThrows(false);
  useUserStore.getState().setSkipped("chemex", true);
  flushUserStore();
  expect(stored().skipped.ids).toEqual(["v60", "chemex"]);
});

test("favori ekleme ve çıkarma kaydedilir", () => {
  useUserStore.getState().toggleFavorite("latte");
  expect(useUserStore.getState().favorites.ids).toEqual(["latte"]);
  flushUserStore();
  expect(stored().favorites.ids).toEqual(["latte"]);
  useUserStore.getState().toggleFavorite("latte");
  flushUserStore();
  expect(stored().favorites.ids).toEqual([]);
});

test("listeden çıkarma kaydedilir", () => {
  useUserStore.getState().addMissing(["buz", "krema"]);
  useUserStore.getState().removeFromList("buz");
  flushUserStore();
  expect(stored().shoppingList.items).toEqual([{ itemId: "krema", checked: false }]);
});
