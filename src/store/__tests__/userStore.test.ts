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
    }),
  );
  hydrateUserStore();
  expect(useUserStore.getState().inventory.ids).toEqual(["sut"]);
  expect(useUserStore.getState().shoppingList.items).toEqual([{ itemId: "buz", checked: false }]);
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
