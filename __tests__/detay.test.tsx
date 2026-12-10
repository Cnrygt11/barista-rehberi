import { router } from "expo-router";
import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { StyleSheet } from "react-native";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => setDeviceLanguage("tr"));

test("latte detayı", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("Latte")).toBeTruthy();
  expect(screen.getByText("Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.")).toBeTruthy();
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
  expect(screen.getByLabelText("Öğütülmüş kahve, 15 g, eksik")).toBeTruthy();
  expect(screen.queryByText("Espresso makinesi")).toBeNull();
  expect(
    screen.getByRole("button", { name: "Moka pot ile" }).props.accessibilityState,
  ).toMatchObject({ selected: true });
});

test("isteğe bağlı malzeme yalnızca ad ve miktar gösterir", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("Şeker")).toBeTruthy();
  expect(screen.getByText("isteğe göre")).toBeTruthy();
  expect(screen.queryByText(/isteğe bağlı/)).toBeNull();
  expect(screen.getByLabelText("Şeker, isteğe göre, isteğe bağlı, eksik")).toBeTruthy();
});

// Telefon (2026-12-10): uzun miktar ("7 g (1 tepeleme tatlı kaşığı)") satırı kaplayınca malzeme adı
// ("Türk kahvesi") harf harf bölünüyordu. Miktar en çok satırın %45'ini alır ve alt satıra geçer.
test("miktar metni ada yer bırakır: en çok %45 genişlik, sarabilir", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(StyleSheet.flatten(screen.getByText("isteğe göre").props.style)).toMatchObject({ maxWidth: "45%", flexShrink: 1 });
});

test("zorunlu malzemenin ekran okuyucu etiketi ad ve miktar", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByLabelText("Süt, 200 ml, eksik")).toBeTruthy();
});

test("porsiyon ve seçili yöntemin adım sayısı iri rakamla", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByText("250")).toBeTruthy();
  expect(screen.getByText("ml porsiyon")).toBeTruthy();
  expect(screen.getByText("3")).toBeTruthy();
  expect(screen.getByText("adım")).toBeTruthy();
  expect(screen.queryByText("zorluk")).toBeNull();

  await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));
  expect(screen.getByText("5")).toBeTruthy();
  expect(screen.queryByText("3")).toBeNull();
});

// Temizlik turu: ekran okuyucu sayıyı birimiyle birlikte tek öğe olarak okur.
test("porsiyon ve adım sayısı birimiyle tek etiket", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByLabelText("250 ml porsiyon")).toBeTruthy();
  expect(screen.getByLabelText("3 adım")).toBeTruthy();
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

test("bilinmeyen id: Geri dön butonu 44 yüksekliğinde", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/yok" });
  expect(StyleSheet.flatten(screen.getByRole("button", { name: "Geri dön" }).props.style)).toMatchObject({
    minHeight: 44,
  });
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

test("Yapmaya başla seçili yöntemle Adım Modu'nu açar", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));
  await fireEvent.press(screen.getByRole("button", { name: "Yapmaya başla" }));
  expect(screen).toHavePathname("/kahve/latte/adim");
  expect(screen).toHaveSearchParams({ id: "latte", yontem: "moka", aroma: "sade" });
  expect(screen.getByText("Alt hazneye valf hizasına kadar sıcak su koy.")).toBeTruthy();
});

test("kalp düğmesi favorilere ekler ve çıkarır", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  // Etiket yapılacak işi söyler; ayrıca "seçili" bildirilmez (TalkBack "Favorilerden çıkar, seçili" demesin).
  const add = screen.getByRole("button", { name: "Favorilere ekle" });
  expect(add.props.accessibilityState?.selected).toBeUndefined();
  await fireEvent.press(add);
  expect(useUserStore.getState().favorites.ids).toEqual(["latte"]);
  const remove = screen.getByRole("button", { name: "Favorilerden çıkar" });
  expect(remove.props.accessibilityState?.selected).toBeUndefined();
  await fireEvent.press(remove);
  expect(useUserStore.getState().favorites.ids).toEqual([]);
  expect(screen.getByRole("button", { name: "Favorilere ekle" })).toBeTruthy();
});
