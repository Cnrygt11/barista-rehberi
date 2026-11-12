import { EMPTY_USER_STATE, parseStoredUserState, serializeUserState, type UserState } from "../userState";

const VALID: UserState = {
  inventory: { ids: ["sut", "v60"], updatedAt: 5 },
  shoppingList: {
    items: [
      { itemId: "buz", checked: false },
      { itemId: "krema", checked: true },
    ],
    updatedAt: 7,
  },
};

const raw = (value: unknown) => JSON.stringify(value);

describe("parseStoredUserState", () => {
  test.each([
    ["kayıt yok", null],
    ["bozuk JSON", "{"],
    ["dizi", "[]"],
    ["başka sürüm", raw({ v: 2, inventory: VALID.inventory, shoppingList: VALID.shoppingList })],
    ["ids dizi değil", raw({ v: 1, inventory: { ids: "sut", updatedAt: 1 }, shoppingList: VALID.shoppingList })],
  ])("%s: boş durum", (_name, value) => {
    expect(parseStoredUserState(value)).toEqual(EMPTY_USER_STATE);
  });

  test("geçerli kayıt gidiş-dönüş", () => {
    expect(parseStoredUserState(serializeUserState(VALID))).toEqual(VALID);
  });

  test("sözlükte olmayan ve temel id'ler atılır", () => {
    const state = parseStoredUserState(
      raw({
        v: 1,
        inventory: { ids: ["sut", "yok", "su"], updatedAt: 5 },
        shoppingList: {
          items: [
            { itemId: "fincan", checked: false },
            { itemId: "yok", checked: false },
            { itemId: "buz", checked: true },
          ],
          updatedAt: 7,
        },
      }),
    );
    expect(state.inventory.ids).toEqual(["sut"]);
    expect(state.shoppingList.items).toEqual([{ itemId: "buz", checked: true }]);
  });

  test("tekrarlar teke iner, hatalı satır atılır", () => {
    const state = parseStoredUserState(
      raw({
        v: 1,
        inventory: { ids: ["sut", "sut", 3], updatedAt: 5 },
        shoppingList: {
          items: [
            { itemId: "buz", checked: false },
            { itemId: "buz", checked: true },
            { itemId: "krema", checked: "evet" },
            null,
            { itemId: "seker", checked: false },
          ],
          updatedAt: 7,
        },
      }),
    );
    expect(state.inventory.ids).toEqual(["sut"]);
    expect(state.shoppingList.items).toEqual([
      { itemId: "buz", checked: false },
      { itemId: "seker", checked: false },
    ]);
  });

  test("updatedAt sayı değilse 0", () => {
    const state = parseStoredUserState(
      raw({
        v: 1,
        inventory: { ids: ["sut"], updatedAt: "dün" },
        shoppingList: { items: [], updatedAt: null },
      }),
    );
    expect(state.inventory.updatedAt).toBe(0);
    expect(state.shoppingList.updatedAt).toBe(0);
  });
});
