import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Depo render'dan önce act olmadan doldurulur: render öncesi act() ilk çizimi bozuyor.
beforeEach(() => setDeviceLanguage("tr"));
afterEach(() => jest.restoreAllMocks());

const checkbox = (name: string) => screen.getByRole("checkbox", { name });

// Detay'daki "Alışveriş listesini aç" artık kendi ekranını açar (2026-12-10); sekmede görünüm anahtarla seçilir.
async function openShopping() {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  await fireEvent.press(screen.getByRole("radio", { name: /^(Alışveriş|Shopping)/ }));
}

// Onay penceresi uygulamanın kendi temalı penceresidir (Android'in varsayılan uyarı kutusu değil).
async function pressDialogButton(text: string) {
  await fireEvent.press(screen.getByRole("button", { name: text }));
}

/** Envanterde bir öğeyi mutfağa ekler: dokun, "Mutfağıma ekle" (2026-12-10'dan beri önce sorulur). */
async function addToKitchen(name: string, yes = "Mutfağıma ekle") {
  await fireEvent.press(checkbox(name));
  await fireEvent.press(screen.getByRole("button", { name: yes }));
}

test("işaretleme yapılabilir sayısını değiştirir", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.getByLabelText("0 içecek yapabilirsin")).toBeTruthy();

  for (const name of ["French press", "Kahve değirmeni", "Kahve çekirdeği", "Su ısıtıcısı"]) {
    await addToKitchen(name);
  }

  expect(screen.getByLabelText("1 içecek yapabilirsin")).toBeTruthy();
  expect(checkbox("French press").props.accessibilityState).toMatchObject({ checked: true });
});

// Telefon notu (2026-12-10, kullanıcı kararı): envanterde mutfakta olmayan öğeye dokununca nereye
// ekleneceği sorulur; mutfakta olana dokununca çıkarma onayı istenir.
describe("envanterde dokunma", () => {
  const owned = () => useUserStore.getState().inventory.ids;
  const listed = () => useUserStore.getState().shoppingList.items.map((i) => i.itemId);

  test("mutfakta olmayan öğe: nereye eklensin diye sorar", async () => {
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await fireEvent.press(checkbox("Süt"));
    expect(screen.getByText("Süt nereye eklensin?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mutfağıma ekle" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alışveriş listesine ekle" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Vazgeç" })).toBeTruthy();
    expect(owned()).not.toContain("sut");
  });

  test("Mutfağıma ekle: mutfağa girer, listeye girmez", async () => {
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await addToKitchen("Süt");
    expect(owned()).toContain("sut");
    expect(listed()).not.toContain("sut");
    expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.queryByText("Süt nereye eklensin?")).toBeNull();
  });

  test("Alışveriş listesine ekle: listeye girer, mutfağa girmez", async () => {
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await addToKitchen("Süt", "Alışveriş listesine ekle");
    expect(listed()).toEqual(["sut"]);
    expect(owned()).not.toContain("sut");
    expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: false });
    expect(screen.getByRole("radio", { name: "Alışveriş 1" })).toBeTruthy();
  });

  test("Vazgeç hiçbir şeyi değiştirmez", async () => {
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await addToKitchen("Süt", "Vazgeç");
    expect(owned()).not.toContain("sut");
    expect(listed()).toEqual([]);
    expect(screen.queryByText("Süt nereye eklensin?")).toBeNull();
  });

  test.each([false, true])("zaten listedeyse (işaretli: %s) listeye ekle seçeneği yok", async (checked) => {
    useUserStore.getState().addMissing(["sut"]);
    if (checked) useUserStore.getState().toggleChecked("sut");
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await fireEvent.press(checkbox("Süt"));
    expect(screen.getByRole("button", { name: "Mutfağıma ekle" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Alışveriş listesine ekle" })).toBeNull();
  });

  // İnceleme: listede olan öğe mutfağa eklenince alınmış sayılır, listeden düşer.
  test("listedeki öğe mutfağa eklenince listeden çıkar", async () => {
    useUserStore.getState().addMissing(["sut", "buz"]);
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await addToKitchen("Süt");
    expect(owned()).toContain("sut");
    expect(listed()).toEqual(["buz"]);
  });

  // İnceleme: ekran okuyucu, dokununca ne olacağını duyar (satır işaret kutusu ama pencere açar).
  test("satırın ekran okuyucu ipucu dokununca ne olacağını söyler", async () => {
    useUserStore.getState().toggleInventory("sut");
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    expect(checkbox("Buz").props.accessibilityHint).toBe("Mutfağına ya da alışveriş listene ekler");
    expect(checkbox("Süt").props.accessibilityHint).toBe("Mutfağından çıkarmadan önce sorar");
  });

  test("mutfakta olan öğe: çıkarma onayı; Çıkar mutfaktan çıkarır", async () => {
    useUserStore.getState().toggleInventory("sut");
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await fireEvent.press(checkbox("Süt"));
    expect(screen.getByText("Süt mutfaktan çıkarılsın mı?")).toBeTruthy();
    expect(owned()).toContain("sut");
    await fireEvent.press(screen.getByRole("button", { name: "Çıkar" }));
    expect(owned()).not.toContain("sut");
    expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: false });
  });

  test("çıkarmada Vazgeç öğeyi mutfakta bırakır", async () => {
    useUserStore.getState().toggleInventory("sut");
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await fireEvent.press(checkbox("Süt"));
    await fireEvent.press(screen.getByRole("button", { name: "Vazgeç" }));
    expect(owned()).toContain("sut");
  });

  test("İngilizce metinler", async () => {
    setDeviceLanguage("en");
    await renderRouter("./app", { initialUrl: "/mutfagim" });
    await fireEvent.press(checkbox("Milk"));
    expect(screen.getByText("Where should Milk go?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add to my kitchen" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add to shopping list" })).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Add to my kitchen" }));
    await fireEvent.press(checkbox("Milk"));
    expect(screen.getByText("Remove Milk from your kitchen?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove" })).toBeTruthy();
  });
});

test("temel öğeler listede yok", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.queryByRole("checkbox", { name: "Su" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Fincan" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Bardak" })).toBeNull();
});

test("görünüm geçişi", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  await fireEvent.press(screen.getByRole("radio", { name: "Alışveriş" }));
  expect(screen.getByText("Listen boş")).toBeTruthy();
  await fireEvent.press(screen.getByRole("radio", { name: "Envanter" }));
  expect(screen.getByLabelText("0 içecek yapabilirsin")).toBeTruthy();
});

test("alışveriş sekmesinde işaretsiz öğe sayısı", async () => {
  useUserStore.getState().addMissing(["sut", "buz"]);
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.getByRole("radio", { name: "Alışveriş 2" })).toBeTruthy();
});

// F4: sözlükte olmayan öğe kayıtta saklanır ama gösterilmez ve sayılmaz.
describe("sözlükte olmayan öğe", () => {
  test("listede gösterilmez, sayılmaz", async () => {
    useUserStore.getState().addMissing(["kaldirilmis-oge", "sut"]);
    await openShopping();
    expect(screen.getByRole("radio", { name: "Alışveriş 1" })).toBeTruthy();
    expect(screen.queryByText("kaldirilmis-oge")).toBeNull();
    expect(checkbox("Süt")).toBeTruthy();
  });

  test("listede yalnızca o varsa boş liste görünür", async () => {
    useUserStore.getState().addMissing(["kaldirilmis-oge"]);
    await openShopping();
    expect(screen.getByText("Listen boş")).toBeTruthy();
  });

  test("envanterde yalnızca o varsa Keşfet tanıtımı görünür", async () => {
    useUserStore.getState().toggleInventory("kaldirilmis-oge");
    await renderRouter("./app");
    expect(screen.getByText("Mutfağında ne var?")).toBeTruthy();
  });
});

// Kullanıcı isteği (2026-11-15): işaretlemek pencere açmaz; seçilenler iki düğmeyle, onayla kaldırılır ya da
// mutfağa gönderilir.
test("alışveriş: işaretlemek pencere açmaz", async () => {
  useUserStore.getState().addMissing(["sut"]);
  await openShopping();

  await fireEvent.press(checkbox("Süt"));

  expect(screen.queryByText(/mutfağına eklensin mi|listeden kaldırılsın mı/)).toBeNull();
  expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: true });
});

test("alışveriş: seçili yoksa iki düğme de yok", async () => {
  useUserStore.getState().addMissing(["sut"]);
  await openShopping();
  expect(screen.queryByRole("button", { name: "Seçilenleri kaldır" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Seçilenleri mutfağa gönder" })).toBeNull();
});

test("alışveriş: seçilenleri mutfağa gönder, onayla", async () => {
  useUserStore.getState().addMissing(["sut", "buz", "krema"]);
  await openShopping();
  await fireEvent.press(checkbox("Süt"));
  await fireEvent.press(checkbox("Buz"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri mutfağa gönder" }));
  expect(screen.getByText("Seçilen 2 malzeme mutfağına eklensin mi?")).toBeTruthy();
  await pressDialogButton("Gönder");
  expect(screen.queryByText("Seçilen 2 malzeme mutfağına eklensin mi?")).toBeNull();

  expect(useUserStore.getState().inventory.ids).toEqual(expect.arrayContaining(["sut", "buz"]));
  expect(useUserStore.getState().shoppingList.items.map((x) => x.itemId)).toEqual(["krema"]);
});

test("alışveriş: seçilenleri kaldır, onayla; mutfağa eklemez", async () => {
  useUserStore.getState().addMissing(["sut", "buz"]);
  await openShopping();
  await fireEvent.press(checkbox("Süt"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri kaldır" }));
  expect(screen.getByText("Seçilen 1 malzeme listeden kaldırılsın mı?")).toBeTruthy();
  await pressDialogButton("Kaldır");

  expect(useUserStore.getState().shoppingList.items.map((x) => x.itemId)).toEqual(["buz"]);
  expect(useUserStore.getState().inventory.ids).not.toContain("sut");
});

test("alışveriş: Vazgeç hiçbir şeyi değiştirmez", async () => {
  useUserStore.getState().addMissing(["sut"]);
  await openShopping();
  await fireEvent.press(checkbox("Süt"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri mutfağa gönder" }));
  await pressDialogButton("Vazgeç");
  expect(screen.queryByText("Seçilen 1 malzeme mutfağına eklensin mi?")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri kaldır" }));
  await pressDialogButton("Vazgeç");
  expect(screen.queryByText("Seçilen 1 malzeme listeden kaldırılsın mı?")).toBeNull();

  expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: true });
  expect(useUserStore.getState().inventory.ids).not.toContain("sut");
});

test("alışveriş: İngilizce tekil onay", async () => {
  setDeviceLanguage("en");
  useUserStore.getState().addMissing(["sut"]);
  await openShopping();
  await fireEvent.press(checkbox("Milk"));
  await fireEvent.press(screen.getByRole("button", { name: "Send selected to kitchen" }));
  expect(screen.getByText("Add 1 selected item to your kitchen?")).toBeTruthy();
});

test("dil değişince gruplar ve işaretler korunur", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  await addToKitchen("French press");

  await fireEvent.press(screen.getAllByText("Profil")[0]);
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  // Sekme çubuğu en son çizilir; ilk eşleşme sayfa başlığıdır.
  await fireEvent.press(screen.getAllByText("My Kitchen").at(-1)!);

  expect(checkbox("French press").props.accessibilityState).toMatchObject({ checked: true });
  expect(screen.getByText("Brewing gear")).toBeTruthy();
});

test("İngilizcede tek kahve tekil yazılır", async () => {
  setDeviceLanguage("en");
  for (const id of ["french-press", "kahve-degirmeni", "kahve-cekirdegi", "su-isiticisi"]) {
    useUserStore.getState().toggleInventory(id);
  }
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.getByLabelText("You can make 1 drink")).toBeTruthy();
  expect(screen.getByText("drink you can make")).toBeTruthy();
});
