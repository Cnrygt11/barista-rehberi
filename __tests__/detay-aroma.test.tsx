import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";

const stock = (...ids: string[]) => ids.forEach((id) => useUserStore.getState().toggleInventory(id));
const LATTE_KITCHEN = ["espresso-makinesi", "sut-kopurtucu", "kahve-cekirdegi", "kahve-degirmeni", "sut"];

describe("Detay'da aroma", () => {
  test("Latte'de aroma satırı, açılışta Plain seçili", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    expect(screen.getByText("Flavour")).toBeTruthy();
    // Boş mutfakta hiçbir aroma yapılamaz: ilk aroma seçili, ikisi de eksik diye okunur.
    expect(screen.getByRole("button", { name: "Plain, missing ingredients" }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByRole("button", { name: "Vanilla, missing ingredients" }).props.accessibilityState).toMatchObject({
      selected: false,
    });
  });

  test("yöntem ve aroma birlikte: Moka + Vanilla", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "With a moka pot" }));
    await fireEvent.press(screen.getByRole("button", { name: /^Vanilla/ }));
    expect(screen.getByText("Vanilla syrup")).toBeTruthy();
    expect(screen.getByLabelText("6 steps")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Start making" }));
    expect(screen).toHaveSearchParams({ id: "latte", yontem: "moka", aroma: "vanilya" });
  });

  test("Vanilla seçilince malzeme, adım sayısı ve tatlılık değişir", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    expect(screen.queryByText("Vanilla syrup")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: /^Vanilla/ }));
    expect(screen.getByText("Vanilla syrup")).toBeTruthy();
    expect(screen.getByLabelText("Milk, 180 ml, missing")).toBeTruthy();
    expect(screen.getByLabelText("4 steps")).toBeTruthy();
    expect(screen.getByLabelText("Sweetness: 2/3")).toBeTruthy();
  });

  test("malzemesi olmayan aroma eksik diye okunur; seçilince yalnızca onun eksiği listeye gider", async () => {
    stock(...LATTE_KITCHEN);
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    expect(screen.getByRole("button", { name: "Plain" })).toBeTruthy();
    const vanilla = screen.getByRole("button", { name: "Vanilla, missing ingredients" });
    await fireEvent.press(vanilla);
    await fireEvent.press(screen.getByRole("button", { name: "Add missing to list" }));
    expect(useUserStore.getState().shoppingList.items.map((i) => i.itemId)).toEqual(["vanilya-surubu"]);
  });

  // "İlk yapılabilen aroma" kuralı alan testinde (aroma.test.ts): fixture'da sade her zaman yapılabilir.
  test("iki aroma da yapılabilirken ilk aroma seçili, ikisi de eksiksiz okunur", async () => {
    stock(...LATTE_KITCHEN, "vanilya-surubu");
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    expect(screen.getByRole("button", { name: "Plain" }).props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByRole("button", { name: "Vanilla" })).toBeTruthy();
  });

  test("Start making seçili yöntem ve aromayla Adım Modu'nu açar", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: /^Vanilla/ }));
    await fireEvent.press(screen.getByRole("button", { name: "Start making" }));
    expect(screen).toHavePathname("/kahve/latte/adim");
    expect(screen).toHaveSearchParams({ id: "latte", yontem: "makine", aroma: "vanilya" });
    expect(screen.getByText("Put 15–20 ml of vanilla syrup in the bottom of the cup.")).toBeTruthy();
  });

  test("aromasız tarifte aroma satırı yok, adreste aroma yok", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/espresso" });
    expect(screen.queryByText("Flavour")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Start making" }));
    expect(screen).toHaveSearchParams({ id: "espresso", yontem: "makine" });
  });
});

describe("kahvesiz içecekte sertlik yok", () => {
  test("Sıcak çikolata Detay'ında sertlik ölçeri yok, Latte'de var", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/sicak-cikolata" });
    expect(screen.queryByLabelText(/^Strength/)).toBeNull();
    expect(screen.getByLabelText("Sweetness: 2/3")).toBeTruthy();
  });

  test("Keşfet kartında sertlik yalnızca kahvede", async () => {
    await renderRouter("./app");
    expect(screen.getByRole("button", { name: /^Latte, 3 steps, 250 ml, Strength: 1\/3/ })).toBeTruthy();
    await fireEvent.press(screen.getByRole("radio", { name: "Other drinks" }));
    expect(screen.getByRole("button", { name: "Hot Chocolate, 2 steps, 250 ml, Sweetness: 2/3, Milkiness: 3/3" })).toBeTruthy();
  });
});

describe("Adım Modu'nda aroma", () => {
  test("aroma=vanilya ile 4 sayfa, ilki şurup; Yaptım! aromayı kaydeder", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine&aroma=vanilya" });
    expect(screen.getByText("Put 15–20 ml of vanilla syrup in the bottom of the cup.")).toBeTruthy();
    expect(screen.getByLabelText("Step 1 of 4")).toBeTruthy();
    for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByRole("button", { name: "Next" }));
    await fireEvent.press(screen.getByRole("button", { name: "I made it!" }));
    expect(useUserStore.getState().completions[0]).toMatchObject({ recipeId: "latte", aroma: "vanilya", steps: 4 });
  });

  test("aroma parametresi yoksa ilk aroma (3 sayfa)", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });
    expect(screen.getByLabelText("Step 1 of 3")).toBeTruthy();
  });

  test("bilinmeyen aroma: bulunamadı", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine&aroma=yok" });
    expect(screen.getByText("Coffee not found")).toBeTruthy();
  });
});
