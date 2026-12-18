import { parseStoredUserState } from "../../test-utils/storedState";
import { EMPTY_USER_STATE, readStoredUserState, serializeUserState, type UserState } from "../userState";

test("tanınmayan kayıt null döner (depo ezmeden önce yedekler)", () => {
  expect(readStoredUserState("{")).toBeNull();
  expect(readStoredUserState(JSON.stringify({ v: 9 }))).toBeNull();
  expect(readStoredUserState("[]")).toBeNull();
});

const VALID: UserState = {
  inventory: { ids: ["sut", "v60"], updatedAt: 5 },
  shoppingList: {
    items: [
      { itemId: "buz", checked: false },
      { itemId: "krema", checked: true },
    ],
    updatedAt: 7,
  },
  completions: [
    { id: "a", recipeId: "french-press", methodId: "press", at: 10 },
    { id: "b", recipeId: "latte", methodId: "makine", at: 20 },
  ],
  favorites: { ids: ["latte", "espresso"], updatedAt: 9 },
  skipped: { ids: ["chemex"], updatedAt: 11 },
};

const raw = (value: unknown) => JSON.stringify(value);

describe("parseStoredUserState", () => {
  test.each([
    ["kayıt yok", null],
    ["bozuk JSON", "{"],
    ["dizi", "[]"],
    ["başka sürüm", raw({ v: 9, inventory: VALID.inventory, shoppingList: VALID.shoppingList })],
  ])("%s: boş durum", (_name, value) => {
    expect(parseStoredUserState(value)).toEqual(EMPTY_USER_STATE);
  });

  test("geçerli kayıt gidiş-dönüş", () => {
    expect(parseStoredUserState(serializeUserState(VALID))).toEqual(VALID);
  });

  // F4: sözlükte olmayan (ör. sonradan kaldırılan ya da adı değişen) öğe kaydı silinmez;
  // ekranlar onu göstermez. Temel öğeler (su, fincan) envantere hiç girmez.
  test("sözlükte olmayan id'ler korunur, temel id'ler atılır", () => {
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
    expect(state.inventory.ids).toEqual(["sut", "yok"]);
    expect(state.shoppingList.items).toEqual([
      { itemId: "yok", checked: false },
      { itemId: "buz", checked: true },
    ]);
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

describe("v2 tamamlanma kayıtları", () => {
  const C = (id: string, recipeId: string, methodId: string, at: unknown) => ({ id, recipeId, methodId, at });

  test("v1 kayıt: envanter ve liste korunur, completions boş", () => {
    const state = parseStoredUserState(
      raw({
        v: 1,
        inventory: { ids: ["sut"], updatedAt: 3 },
        shoppingList: { items: [{ itemId: "buz", checked: false }], updatedAt: 4 },
      }),
    );
    expect(state).toEqual({
      inventory: { ids: ["sut"], updatedAt: 3 },
      shoppingList: { items: [{ itemId: "buz", checked: false }], updatedAt: 4 },
      favorites: { ids: [], updatedAt: 0 },
      skipped: { ids: [], updatedAt: 0 },
      completions: [],
    });
  });

  // Bozuk bir bölüm diğerlerini götürmez: tamamlanma geçmişi silinmez (ana spec §5.2).
  test("envanter bozuksa yalnızca envanter boş, liste ve kayıtlar korunur", () => {
    const state = parseStoredUserState(
      raw({ v: 2, inventory: { ids: "sut", updatedAt: 1 }, shoppingList: VALID.shoppingList, completions: VALID.completions }),
    );
    expect(state.inventory).toEqual({ ids: [], updatedAt: 0 });
    expect(state.shoppingList).toEqual(VALID.shoppingList);
    expect(state.completions).toEqual(VALID.completions);
  });

  test("liste yoksa yalnızca liste boş, envanter ve kayıtlar korunur", () => {
    const state = parseStoredUserState(raw({ v: 2, inventory: VALID.inventory, completions: VALID.completions }));
    expect(state.inventory).toEqual(VALID.inventory);
    expect(state.shoppingList).toEqual({ items: [], updatedAt: 0 });
    expect(state.completions).toEqual(VALID.completions);
  });

  test("v2 completions dizi değilse boş, envanter korunur", () => {
    const state = parseStoredUserState(
      raw({ v: 2, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: "x" }),
    );
    expect(state.inventory).toEqual(VALID.inventory);
    expect(state.shoppingList).toEqual(VALID.shoppingList);
    expect(state.completions).toEqual([]);
  });

  test("biçimi bozuk tamamlanma satırları atılır", () => {
    const state = parseStoredUserState(
      raw({
        v: 2,
        inventory: VALID.inventory,
        shoppingList: VALID.shoppingList,
        completions: [
          "x",
          null,
          C("", "latte", "makine", 1),
          { id: "k0", recipeId: 3, methodId: "makine", at: 2 },
          C("k3", "latte", "makine", "x"),
          C("k4", "latte", "makine", 4),
          C("k4", "espresso", "makine", 5),
          C("k5", "espresso", "makine", 6),
        ],
      }),
    );
    expect(state.completions).toEqual([C("k4", "latte", "makine", 4), C("k5", "espresso", "makine", 6)]);
  });

  // Ana spec §5.2: kayıtlar yalnızca eklenir, silinmez. Katalog değişse de kayıt korunur;
  // hesaplar katalogda olmayanları zaten yok sayar.
  test("katalogda olmayan tarif ya da yöntem kaydı korunur", () => {
    const state = parseStoredUserState(
      raw({
        v: 2,
        inventory: VALID.inventory,
        shoppingList: VALID.shoppingList,
        completions: [C("k1", "yok", "makine", 2), C("k2", "latte", "yok", 3)],
      }),
    );
    expect(state.completions).toEqual([C("k1", "yok", "makine", 2), C("k2", "latte", "yok", 3)]);
  });

  test("eşit at'te id sırası", () => {
    const state = parseStoredUserState(
      raw({
        v: 2,
        inventory: VALID.inventory,
        shoppingList: VALID.shoppingList,
        completions: [C("b", "latte", "makine", 5), C("a", "latte", "makine", 5)],
      }),
    );
    expect(state.completions.map((c) => c.id)).toEqual(["a", "b"]);
  });

  test("completions at'e göre kararlı sıralanır", () => {
    const state = parseStoredUserState(
      raw({
        v: 2,
        inventory: VALID.inventory,
        shoppingList: VALID.shoppingList,
        completions: [C("b", "latte", "makine", 5), C("c", "latte", "makine", 2), C("d", "latte", "makine", 2)],
      }),
    );
    expect(state.completions.map((c) => c.id)).toEqual(["c", "d", "b"]);
  });
});

// A grubu: Yol bonusu ve kazanılan rozetler kayıt anında kayda dondurulur (v3).
describe("v3 dondurulmuş kazanımlar", () => {
  const STAMPED: UserState = {
    ...VALID,
    completions: [
      { id: "a", recipeId: "french-press", methodId: "press", at: 10, bonus: true, badges: ["ilk-fincan", "demleme-kasifi"] },
      { id: "b", recipeId: "latte", methodId: "makine", at: 20 },
    ],
  };

  // v7: durağı tamamlayan kayıt (`stop`) kayıpsız okunur; bozuk alan yalnızca düşer.
  test("durak damgası gidiş-dönüş kayıpsız, bozuksa düşer", () => {
    const row = { id: "s", recipeId: "latte", methodId: "makine", at: 1 };
    const state: UserState = { ...VALID, completions: [{ ...row, stop: true }] };
    expect(parseStoredUserState(serializeUserState(state))).toEqual(state);
    const broken = raw({ ...JSON.parse(serializeUserState(VALID)), completions: [{ ...row, stop: "evet" }] });
    expect(parseStoredUserState(broken)!.completions).toEqual([row]);
  });

  // v8: seçilen aroma kayıpsız okunur; bozuksa yalnızca alan düşer.
  test("aroma gidiş-dönüş kayıpsız, bozuksa düşer", () => {
    const row = { id: "s", recipeId: "latte", methodId: "makine", at: 1 };
    const state: UserState = { ...VALID, completions: [{ ...row, aroma: "vanilya" }] };
    expect(parseStoredUserState(serializeUserState(state))).toEqual(state);
    for (const aroma of ["", 3]) {
      const broken = raw({ ...JSON.parse(serializeUserState(VALID)), completions: [{ ...row, aroma }] });
      expect(parseStoredUserState(broken)!.completions).toEqual([row]);
    }
  });

  test("v7 kayıt kayıpsız okunur: durak, adım ve rozetler korunur, aroma yok", () => {
    const row = { id: "s", recipeId: "latte", methodId: "makine", at: 1, stop: true, bonus: true, steps: 3, badges: ["ilk-fincan"] };
    const v7 = raw({ ...JSON.parse(serializeUserState(VALID)), v: 7, completions: [row] });
    expect(parseStoredUserState(v7)!.completions).toEqual([row]);
  });

  test("bonus ve rozetlerle gidiş-dönüş kayıpsız", () => {
    const text = serializeUserState(STAMPED);
    expect(parseStoredUserState(text)).toEqual(STAMPED);
  });

  // Eski biçimdeki kayıt (Aşama 4 v2, dondurulmuş alan yok) çökmeden ve kayıpsız okunur.
  test("v2 kayıt okunur: envanter, liste ve kayıtlar korunur", () => {
    const v2 = raw({ v: 2, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: VALID.completions });
    expect(parseStoredUserState(v2)).toEqual({ ...VALID, favorites: { ids: [], updatedAt: 0 }, skipped: { ids: [], updatedAt: 0 } });
  });

  test("bozuk bonus ya da rozet alanı satırı atmaz, yalnızca alan düşer", () => {
    const row = { id: "k", recipeId: "latte", methodId: "makine", at: 1 };
    const state = parseStoredUserState(
      raw({
        v: 3,
        inventory: VALID.inventory,
        shoppingList: VALID.shoppingList,
        completions: [
          { ...row, id: "k1", bonus: "evet", badges: "ilk-fincan" },
          { ...row, id: "k2", bonus: false, badges: [] },
          { ...row, id: "k3", badges: ["kasif", 3, "", "kasif", "gezgin"] },
        ],
      }),
    );
    expect(state.completions).toEqual([
      { ...row, id: "k1" },
      { ...row, id: "k2" },
      { ...row, id: "k3", badges: ["kasif", "gezgin"] },
    ]);
  });
});

// Adım/XP: "Yaptım!" anındaki adım sayısı kayda dondurulur (v4).
describe("v4 dondurulmuş adım sayısı", () => {
  const row = { id: "s", recipeId: "latte", methodId: "moka", at: 1 };

  test("steps gidiş-dönüş kayıpsız", () => {
    const state: UserState = { ...VALID, completions: [{ ...row, steps: 5 }] };
    const text = serializeUserState(state);
    expect(parseStoredUserState(text)).toEqual(state);
  });

  test("v3 kayıt okunur, steps alanı yok", () => {
    const v3 = raw({ v: 3, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: [row] });
    expect(parseStoredUserState(v3).completions).toEqual([row]);
  });

  test.each([0, -2, 2.5, 1001, 1e308, "5", null])("bozuk steps (%p) düşer, kayıt kalır", (steps) => {
    const v4 = raw({ v: 4, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: [{ ...row, steps }] });
    expect(parseStoredUserState(v4).completions).toEqual([row]);
  });
});

// Favoriler (v5).
describe("v5 favoriler", () => {
  test("favorilerle gidiş-dönüş kayıpsız", () => {
    const text = serializeUserState(VALID);
    expect(parseStoredUserState(text)).toEqual(VALID);
  });

  test("v4 kayıt boş favorilerle okunur, diğer bölümler korunur", () => {
    const v4 = raw({ v: 4, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: VALID.completions });
    expect(parseStoredUserState(v4)).toEqual({ ...VALID, favorites: { ids: [], updatedAt: 0 }, skipped: { ids: [], updatedAt: 0 } });
  });

  test.each([
    ["dizi değil", { ids: "latte", updatedAt: 3 }, { ids: [], updatedAt: 0 }],
    ["geçersiz ve tekrar eden id", { ids: [1, "", "latte", "latte", "yok"], updatedAt: 3 }, { ids: ["latte", "yok"], updatedAt: 3 }],
    ["nesne değil", "latte", { ids: [], updatedAt: 0 }],
  ])("bozuk favoriler (%s) yalnızca o bölümü düzeltir", (_name, favorites, expected) => {
    const v5 = raw({ v: 5, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: VALID.completions, favorites });
    const state = parseStoredUserState(v5);
    expect(state.favorites).toEqual(expected);
    expect(state.inventory).toEqual(VALID.inventory);
  });
});

// Barista Yolu: kullanıcının atladığı duraklar (v6).
describe("v6 atlanan duraklar", () => {
  test("v8 olarak yazılır, gidiş-dönüş kayıpsız", () => {
    const text = serializeUserState(VALID);
    expect(JSON.parse(text).v).toBe(8);
    expect(parseStoredUserState(text)).toEqual(VALID);
  });

  test("v5 kayıt boş atlamalarla okunur, diğer bölümler korunur", () => {
    const v5 = raw({ v: 5, inventory: VALID.inventory, shoppingList: VALID.shoppingList, completions: VALID.completions, favorites: VALID.favorites });
    expect(parseStoredUserState(v5)).toEqual({ ...VALID, skipped: { ids: [], updatedAt: 0 } });
  });

  test("bozuk atlamalar yalnızca kendini düzeltir", () => {
    const v6 = raw({ ...JSON.parse(serializeUserState(VALID)), skipped: { ids: [3, "", "v60", "v60"], updatedAt: 4 } });
    const state = parseStoredUserState(v6);
    expect(state.skipped).toEqual({ ids: ["v60"], updatedAt: 4 });
    expect(state.favorites).toEqual(VALID.favorites);
  });
});
