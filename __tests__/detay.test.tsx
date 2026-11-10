import { router } from "expo-router";
import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => setDeviceLanguage("tr"));

test("latte detayı", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("Latte")).toBeTruthy();
  expect(screen.getByText("Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.")).toBeTruthy();
  expect(screen.getByText("Porsiyon: 250 ml")).toBeTruthy();
  expect(screen.getByText("Orta")).toBeTruthy();
  expect(screen.getByLabelText("Sütlülük: 3/3")).toBeTruthy();
});

test("yöntem değişimi malzeme listesini günceller", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("Espresso makinesi")).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Espresso makinesiyle" }).props.accessibilityState,
  ).toMatchObject({ selected: true });

  await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));

  expect(screen.getByText("Moka pot")).toBeTruthy();
  expect(screen.getByText("Öğütülmüş kahve · 15 g")).toBeTruthy();
  expect(screen.queryByText("Espresso makinesi")).toBeNull();
  expect(
    screen.getByRole("button", { name: "Moka pot ile" }).props.accessibilityState,
  ).toMatchObject({ selected: true });
});

test("isteğe bağlı etiketi", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("Şeker · isteğe göre (isteğe bağlı)")).toBeTruthy();
});

test("tek yöntemde seçici yok", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/espresso" });
  expect(screen.getByText("Espresso")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Espresso makinesiyle" })).toBeNull();
});

test("bilinmeyen id çökmez, geri dön ana sayfaya gider", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/yok" });
  expect(screen.getByText("Kahve bulunamadı")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Geri dön" }));
  expect(screen).toHavePathname("/");
});

test("derin linkle açılan detayda geri butonu ana sayfaya gider", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  await fireEvent.press(screen.getByLabelText("Geri dön"));
  expect(screen).toHavePathname("/");
});

test("keşfetten gelen detayda geri butonu önceki ekrana döner", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Latte"));
  expect(screen).toHavePathname("/kahve/latte");
  await fireEvent.press(screen.getByLabelText("Geri dön"));
  await waitFor(() => expect(screen).toHavePathname("/"));
  expect(screen.getByText("Bugün ne içelim?")).toBeTruthy();
  // back() yığından bir ekran çıkarır; replace("/") ise Detay'ı Keşfet ile değiştirip yığını iki ekranlı bırakırdı.
  expect(router.canGoBack()).toBe(false);
});
