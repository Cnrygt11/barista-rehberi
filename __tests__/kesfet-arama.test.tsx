import { fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Keyboard } from "react-native";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Telefon notu (2026-12-10, kullanıcı kararı): Keşfet'te arama kutusu; ad ve aroma adıyla, iki dilde,
// Türkçe karakterleri esnek eşler. Arama bütün içeceklerde yapılır (sekmeden bağımsız).
const cardNames = () =>
  screen
    .getAllByRole("button")
    .map((b) => String(b.props.accessibilityLabel ?? ""))
    .filter((label) => /steps?, \d+ ml/.test(label))
    .map((label) => label.split(",")[0]);
const search = () => screen.getByLabelText("Search drinks or flavors");
const type = (text: string) => fireEvent.changeText(search(), text);

test("arama kutusu var; boşken liste değişmez", async () => {
  await renderRouter("./app");
  expect(search().props.placeholder).toBe("Search drinks or flavors");
  expect(cardNames()).toEqual(["Espresso", "Latte", "French Press"]);
});

test("ada göre süzer", async () => {
  await renderRouter("./app");
  await type("latte");
  expect(cardNames()).toEqual(["Latte"]);
});

test("aroma adıyla bulur", async () => {
  await renderRouter("./app");
  await type("vanilla");
  expect(cardNames()).toEqual(["Latte"]);
});

test("sekmeden bağımsız: Kahveler açıkken diğer içeceği de bulur", async () => {
  await renderRouter("./app");
  await type("hot");
  expect(cardNames()).toEqual(["Hot Chocolate"]);
});

test("ararken sekme anahtarı, şeritler ve etiket çipleri gizlenir", async () => {
  useUserStore.getState().toggleFavorite("espresso");
  await renderRouter("./app");
  expect(screen.getByText("Your favorites")).toBeTruthy();
  await type("lat");
  for (const hidden of ["Your favorites", "What's in your kitchen?", "Strong & Bold"]) {
    expect(screen.queryByText(hidden)).toBeNull();
  }
  expect(screen.queryByRole("radio", { name: "Coffees" })).toBeNull();
});

test("sonuç yoksa söyler", async () => {
  await renderRouter("./app");
  await type("xyz");
  expect(cardNames()).toEqual([]);
  expect(screen.getByText("Nothing found for “xyz”.")).toBeTruthy();
});

test("temizle düğmesi aramayı siler", async () => {
  await renderRouter("./app");
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  await type("latte");
  await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
  expect(search().props.value).toBe("");
  expect(cardNames()).toEqual(["Espresso", "Latte", "French Press"]);
});

// İnceleme: klavye sonuçları örtmesin, Detay'a açık taşınmasın; sonuç yoksa ekran okuyucu duyar.
test("sonuç açılınca klavye kapanır; kaydırınca kapanır", async () => {
  const dismiss = jest.spyOn(Keyboard, "dismiss");
  await renderRouter("./app");
  expect(screen.getByTestId("kesfet-liste").props.keyboardDismissMode).toBe("on-drag");
  await type("latte");
  await fireEvent.press(screen.getByRole("button", { name: /^Latte, / }));
  expect(dismiss).toHaveBeenCalled();
  dismiss.mockRestore();
});

test("sonuç yok mesajı ekran okuyucuya duyurulur", async () => {
  await renderRouter("./app");
  await type("xyz");
  expect(screen.getByText("Nothing found for “xyz”.").props.accessibilityLiveRegion).toBe("polite");
});

test("arama silinince önceki etiket seçimi geri gelir", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Strong & Bold"));
  const filtered = cardNames();
  await type("latte");
  await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
  expect(cardNames()).toEqual(filtered);
});

test("Türkçe: Türkçe karakter yazmadan bulur", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  const box = screen.getByLabelText("İçecek ya da aroma ara");
  await fireEvent.changeText(box, "sicak");
  expect(screen.getAllByText("Sıcak Çikolata").length).toBeGreaterThan(0);
  await fireEvent.changeText(box, "qqq");
  expect(screen.getByText("“qqq” için bir şey bulamadık.")).toBeTruthy();
});
