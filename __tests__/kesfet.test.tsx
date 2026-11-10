import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

const NAMES = ["Espresso", "Latte", "French Press"];

function expectVisible(names: string[]) {
  for (const name of names) {
    expect(screen.getByText(name)).toBeTruthy();
  }
}

test("tüm kahveler listelenir", async () => {
  await renderRouter("./app");
  expectVisible(NAMES);
});

test("Demleme filtresi", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Demleme"));
  expect(screen.getByText("French Press")).toBeTruthy();
  expect(screen.queryByText("Latte")).toBeNull();
});

test("filtre tekrar basılınca kalkar", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Demleme"));
  await fireEvent.press(screen.getByText("Demleme"));
  expectVisible(NAMES);
});

test("sonuçsuz filtre boş durum gösterir", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Soğuk"));
  expect(screen.getByText("Bu filtrelere uyan kahve yok")).toBeTruthy();
  expect(screen.queryByText("Latte")).toBeNull();
  await fireEvent.press(screen.getByText("Filtreleri temizle"));
  expectVisible(NAMES);
});

test("kart Detay'a gider", async () => {
  // Task 6 Detay ekranı gelince kaldırılacak
  await renderRouter({ appDir: "./app", overrides: { "kahve/[id]/index": () => null } });
  await fireEvent.press(screen.getByText("Latte"));
  await waitFor(() => expect(screen).toHavePathname("/kahve/latte"));
});

test("profil noktaları erişilebilir", async () => {
  await renderRouter("./app");
  expect(screen.getByLabelText("Sertlik: 3/3")).toBeTruthy();
});
