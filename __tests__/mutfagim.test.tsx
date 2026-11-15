import { router } from "expo-router";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Alert, type AlertButton } from "react-native";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Depo render'dan önce act olmadan doldurulur: render öncesi act() ilk çizimi bozuyor.
beforeEach(() => setDeviceLanguage("tr"));
afterEach(() => jest.restoreAllMocks());

const checkbox = (name: string) => screen.getByRole("checkbox", { name });

async function openShopping() {
  await renderRouter("./app", { initialUrl: "/mutfagim?gorunum=alisveris" });
}

// Senkron act() test ortamını bozuyor (sonraki testler de çizilmiyor); hep async act.
async function pressAlertButton(text: string) {
  const buttons = (Alert.alert as jest.Mock).mock.calls.at(-1)![2] as AlertButton[];
  await act(async () => buttons.find((b) => b.text === text)!.onPress?.());
}

test("işaretleme yapılabilir sayısını değiştirir", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.getByLabelText("0 kahve yapabilirsin")).toBeTruthy();

  for (const name of ["French press", "Kahve değirmeni", "Kahve çekirdeği", "Su ısıtıcısı"]) {
    await fireEvent.press(checkbox(name));
  }

  expect(screen.getByLabelText("1 kahve yapabilirsin")).toBeTruthy();
  expect(checkbox("French press").props.accessibilityState).toMatchObject({ checked: true });
});

test("temel öğeler listede yok", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.queryByRole("checkbox", { name: "Su" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Fincan" })).toBeNull();
  expect(screen.queryByRole("checkbox", { name: "Bardak" })).toBeNull();
});

test("gorunum parametresi", async () => {
  await openShopping();
  expect(screen.getByText("Listen boş")).toBeTruthy();
});

test("tanınmayan gorunum Envanter açar", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim?gorunum=x" });
  expect(screen.getByLabelText("0 kahve yapabilirsin")).toBeTruthy();
});

test("görünüm geçişi", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  await fireEvent.press(screen.getByRole("radio", { name: "Alışveriş" }));
  expect(screen.getByText("Listen boş")).toBeTruthy();
  await fireEvent.press(screen.getByRole("radio", { name: "Envanter" }));
  expect(screen.getByLabelText("0 kahve yapabilirsin")).toBeTruthy();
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
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openShopping();

  await fireEvent.press(checkbox("Süt"));

  expect(alert).not.toHaveBeenCalled();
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
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openShopping();
  await fireEvent.press(checkbox("Süt"));
  await fireEvent.press(checkbox("Buz"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri mutfağa gönder" }));
  expect((Alert.alert as jest.Mock).mock.calls[0][0]).toBe("Seçilen 2 malzeme mutfağına eklensin mi?");
  await pressAlertButton("Gönder");

  expect(useUserStore.getState().inventory.ids).toEqual(expect.arrayContaining(["sut", "buz"]));
  expect(useUserStore.getState().shoppingList.items.map((x) => x.itemId)).toEqual(["krema"]);
});

test("alışveriş: seçilenleri kaldır, onayla; mutfağa eklemez", async () => {
  useUserStore.getState().addMissing(["sut", "buz"]);
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openShopping();
  await fireEvent.press(checkbox("Süt"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri kaldır" }));
  expect((Alert.alert as jest.Mock).mock.calls[0][0]).toBe("Seçilen 1 malzeme listeden kaldırılsın mı?");
  await pressAlertButton("Kaldır");

  expect(useUserStore.getState().shoppingList.items.map((x) => x.itemId)).toEqual(["buz"]);
  expect(useUserStore.getState().inventory.ids).not.toContain("sut");
});

test("alışveriş: Vazgeç hiçbir şeyi değiştirmez", async () => {
  useUserStore.getState().addMissing(["sut"]);
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await openShopping();
  await fireEvent.press(checkbox("Süt"));

  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri mutfağa gönder" }));
  await pressAlertButton("Vazgeç");
  await fireEvent.press(screen.getByRole("button", { name: "Seçilenleri kaldır" }));
  await pressAlertButton("Vazgeç");

  expect(checkbox("Süt").props.accessibilityState).toMatchObject({ checked: true });
  expect(useUserStore.getState().inventory.ids).not.toContain("sut");
});

test("alışveriş: İngilizce tekil onay", async () => {
  setDeviceLanguage("en");
  useUserStore.getState().addMissing(["sut"]);
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await renderRouter("./app", { initialUrl: "/mutfagim?gorunum=alisveris" });
  await fireEvent.press(checkbox("Milk"));
  await fireEvent.press(screen.getByRole("button", { name: "Send selected to kitchen" }));
  expect((Alert.alert as jest.Mock).mock.calls[0][0]).toBe("Add 1 selected item to your kitchen?");
});

test("dil değişince gruplar ve işaretler korunur", async () => {
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  await fireEvent.press(checkbox("French press"));

  await fireEvent.press(screen.getAllByText("Profil")[0]);
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  // Sekme çubuğu en son çizilir; ilk eşleşme sayfa başlığıdır.
  await fireEvent.press(screen.getAllByText("My Kitchen").at(-1)!);

  expect(checkbox("French press").props.accessibilityState).toMatchObject({ checked: true });
  expect(screen.getByText("Brewing gear")).toBeTruthy();
});

test("sekme açıkken aynı parametreyle tekrar gelince Alışveriş açılır", async () => {
  await openShopping();
  await fireEvent.press(screen.getByRole("radio", { name: "Envanter" }));
  expect(screen.getByLabelText("0 kahve yapabilirsin")).toBeTruthy();

  await act(async () => router.push("/mutfagim?gorunum=alisveris"));

  expect(screen.getByText("Listen boş")).toBeTruthy();
});

test("İngilizcede tek kahve tekil yazılır", async () => {
  setDeviceLanguage("en");
  for (const id of ["french-press", "kahve-degirmeni", "kahve-cekirdegi", "su-isiticisi"]) {
    useUserStore.getState().toggleInventory(id);
  }
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  expect(screen.getByLabelText("You can make 1 coffee")).toBeTruthy();
  expect(screen.getByText("coffee you can make")).toBeTruthy();
});
