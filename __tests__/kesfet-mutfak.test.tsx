import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Depo render'dan önce act olmadan doldurulur: render öncesi act() ilk çizimi bozuyor.
beforeEach(() => setDeviceLanguage("tr"));

function own(...ids: string[]) {
  for (const id of ids) useUserStore.getState().toggleInventory(id);
}

// Bu envanterle Espresso ve French Press yapılabilir; Latte'nin makine yönteminde yalnızca süt eksik.
const KITCHEN = [
  "french-press",
  "kahve-degirmeni",
  "kahve-cekirdegi",
  "su-isiticisi",
  "espresso-makinesi",
  "sut-kopurtucu",
];

test("envanter boşken tanıtım bloğu", async () => {
  await renderRouter("./app");
  expect(screen.getByText("Mutfağında ne var?")).toBeTruthy();
  expect(screen.queryByText("Şu an yapabileceklerin")).toBeNull();

  await fireEvent.press(screen.getByRole("button", { name: "Mutfağını tanıt" }));
  await waitFor(() => expect(screen).toHavePathname("/mutfagim"));
});

test("şeritler", async () => {
  own(...KITCHEN);
  await renderRouter("./app");

  expect(screen.getByText("Şu an yapabileceklerin")).toBeTruthy();
  expect(screen.getAllByText("French Press")).toHaveLength(2);
  expect(screen.getAllByText("Espresso")).toHaveLength(2);
  expect(screen.getByText("Bir eksikle")).toBeTruthy();
  expect(screen.getByLabelText("Latte, Eksik: Süt")).toBeTruthy();
  expect(screen.queryByText("Mutfağında ne var?")).toBeNull();
});

test("şerit kartı Detay'a gider", async () => {
  own(...KITCHEN);
  await renderRouter("./app");
  await fireEvent.press(screen.getByLabelText("Latte, Eksik: Süt"));
  await waitFor(() => expect(screen).toHavePathname("/kahve/latte"));
});

test("filtre şeritleri değiştirmez", async () => {
  own(...KITCHEN);
  await renderRouter("./app");
  // Sütlü filtresi French Press kartını gizler; şeritteki French Press kalır.
  await fireEvent.press(screen.getByText("Sütlü & Yumuşak"));

  expect(screen.getByText("Şu an yapabileceklerin")).toBeTruthy();
  expect(screen.getAllByText("French Press")).toHaveLength(1);
});

test("ekran açıkken envanter değişince şeritler güncellenir", async () => {
  await renderRouter("./app");
  expect(screen.queryByText("Şu an yapabileceklerin")).toBeNull();

  await act(async () => own("french-press", "kahve-degirmeni", "kahve-cekirdegi", "su-isiticisi"));

  expect(screen.getByText("Şu an yapabileceklerin")).toBeTruthy();
  expect(screen.queryByText("Mutfağında ne var?")).toBeNull();
});
