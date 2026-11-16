// B3: tarif fotoğrafları expo-image ile çizilir (kutuya küçültme, önbellek, liste geri dönüşümü).
import { renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("expo-image", () => {
  const React = require("react");
  const { View } = require("react-native");
  return { Image: jest.fn((props: object) => React.createElement(View, { ...props, testID: "foto" })) };
});

beforeEach(() => setDeviceLanguage("tr"));

const photos = () =>
  screen.getAllByTestId("foto").map((n) => {
    const { contentFit, cachePolicy, recyclingKey } = n.props;
    return { contentFit, cachePolicy, recyclingKey };
  });

test("Keşfet kartları ve şeritleri expo-image ile, kapla kırpılmış ve önbellekli", async () => {
  // Espresso ve French Press yapılabilir, Latte'de bir eksik: iki şerit dolu.
  for (const id of ["french-press", "kahve-degirmeni", "kahve-cekirdegi", "su-isiticisi", "espresso-makinesi", "sut-kopurtucu"]) {
    useUserStore.getState().toggleInventory(id);
  }
  await renderRouter("./app");
  const shown = photos();
  // 4 kart (sıcak çikolata dahil) + 2 yapılabilir + 1 bir eksik
  expect(shown).toHaveLength(7);
  for (const p of shown) {
    expect(p).toEqual({ contentFit: "cover", cachePolicy: "memory-disk", recyclingKey: expect.any(String) });
  }
  expect(shown.map((p) => p.recyclingKey).sort()).toEqual(
    ["espresso", "espresso", "french-press", "french-press", "latte", "latte", "sicak-cikolata"],
  );
});

test("Detay fotoğrafı expo-image ile", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(photos()).toEqual([{ contentFit: "cover", cachePolicy: "memory-disk", recyclingKey: undefined }]);
});
