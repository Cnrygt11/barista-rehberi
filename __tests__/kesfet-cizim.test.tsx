// B4: Keşfet ızgarasındaki kartlar yalnızca kendi verileri değişince yeniden çizilir.
// ProfileMeter yalnızca kartta çizilir (kart başına 3): çağrı sayısı kart çizimini sayar.
import { act, renderRouter } from "expo-router/testing-library";

import { ProfileMeter } from "@/ui/ProfileMeter";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("@/ui/ProfileMeter", () => ({ ProfileMeter: jest.fn(() => null) }));
const meterMock = ProfileMeter as unknown as jest.Mock;

beforeEach(() => {
  setDeviceLanguage("tr");
  meterMock.mockClear();
});

test("Mutfağım'da bir işaretleme Keşfet kartlarını yeniden çizmez", async () => {
  await renderRouter("./app");
  expect(meterMock.mock.calls.length).toBeGreaterThan(0);
  meterMock.mockClear();

  await act(async () => useUserStore.getState().toggleInventory("sut"));
  await act(async () => useUserStore.getState().toggleInventory("buz"));
  expect(meterMock).not.toHaveBeenCalled();
});

test("kahve yapılınca yalnızca o kart yeniden çizilir", async () => {
  await renderRouter("./app");
  meterMock.mockClear();

  await act(async () => {
    useUserStore.getState().complete("latte", "makine");
  });
  expect(meterMock).toHaveBeenCalledTimes(3);
});
