import { parseStoredUserState, serializeUserState } from "@/domain/userState";
import { getStoredValue, setKvReadThrows, setKvWriteThrows, setStoredValue } from "@/test-utils/i18nMocks";

import { hydrateUserStore, useUserStore } from "../userStore";

const stored = () => parseStoredUserState(getStoredValue("user-state"));

test("açılışta kayıt okunur", () => {
  setStoredValue(
    "user-state",
    serializeUserState({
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
    badges: ["ilk-fincan", "sutlu-severler"],
  });
  expect(useUserStore.getState().completions).toEqual([record]);
  expect(stored().completions).toEqual([record]);
});

test("her işlem kaydedilir", () => {
  const store = useUserStore.getState();
  store.toggleInventory("sut");
  expect(stored().inventory.ids).toEqual(["sut"]);

  useUserStore.getState().addMissing(["buz", "krema"]);
  useUserStore.getState().toggleChecked("buz");
  expect(stored().shoppingList.items).toEqual([
    { itemId: "buz", checked: true },
    { itemId: "krema", checked: false },
  ]);

  useUserStore.getState().moveToInventory("buz");
  expect(stored().inventory.ids).toEqual(["sut", "buz"]);

  useUserStore.getState().toggleChecked("krema");
  useUserStore.getState().clearChecked();
  expect(stored().shoppingList.items).toEqual([]);
});

test("yazma hatası yutulur, durum güncellenir", () => {
  setKvWriteThrows(true);
  expect(() => useUserStore.getState().toggleInventory("sut")).not.toThrow();
  expect(useUserStore.getState().inventory.ids).toEqual(["sut"]);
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

test("listeden çıkarma kaydedilir", () => {
  useUserStore.getState().addMissing(["buz", "krema"]);
  useUserStore.getState().removeFromList("buz");
  expect(stored().shoppingList.items).toEqual([{ itemId: "krema", checked: false }]);
});
