// B4: Keşfet ızgarasındaki kartlar yalnızca kendi verileri değişince yeniden çizilir.
// ProfileMeter yalnızca kartta çizilir (kart başına 3): çağrı sayısı kart çizimini sayar.
import { Image } from "expo-image";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { StyleSheet } from "react-native";

import { ProfileMeter } from "@/ui/ProfileMeter";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("@/ui/ProfileMeter", () => ({ ProfileMeter: jest.fn(() => null) }));
jest.mock("expo-image", () => ({ Image: jest.fn(() => null) }));
const meterMock = ProfileMeter as unknown as jest.Mock;
const imageMock = Image as unknown as jest.Mock;

beforeEach(() => {
  setDeviceLanguage("tr");
  meterMock.mockClear();
  imageMock.mockClear();
});

test("Mutfağım'da bir işaretleme Keşfet kartlarını yeniden çizmez", async () => {
  await renderRouter("./app");
  expect(meterMock.mock.calls.length).toBeGreaterThan(0);
  meterMock.mockClear();

  await act(async () => useUserStore.getState().toggleInventory("sut"));
  await act(async () => useUserStore.getState().toggleInventory("buz"));
  expect(meterMock).not.toHaveBeenCalled();
});

// F8: etiket filtresi şeritleri (fotoğraflı mini kartlar) yeniden çizmez.
test("etiket filtresine dokunmak şeritleri yeniden çizmez", async () => {
  for (const id of ["french-press", "kahve-degirmeni", "kahve-cekirdegi", "su-isiticisi", "espresso-makinesi", "sut-kopurtucu"]) {
    useUserStore.getState().toggleInventory(id);
  }
  await renderRouter("./app");
  // Şerit fotoğrafı 80 yüksekliğinde (kart fotoğrafı 110).
  const stripPhotos = () =>
    imageMock.mock.calls.filter(([props]) => StyleSheet.flatten(props.style)?.height === 80).length;
  expect(stripPhotos()).toBeGreaterThan(0);
  imageMock.mockClear();

  await fireEvent.press(screen.getByRole("button", { name: "Sütlü & Yumuşak" }));
  expect(stripPhotos()).toBe(0);
});

test("kahve yapılınca yalnızca o kart yeniden çizilir", async () => {
  await renderRouter("./app");
  meterMock.mockClear();

  await act(async () => {
    useUserStore.getState().complete("latte", "makine");
  });
  expect(meterMock).toHaveBeenCalledTimes(3);
});
