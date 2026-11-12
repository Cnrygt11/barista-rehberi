// Dil ve tema geçişinde yalnızca görünen sekme çizilir; görünmeyen sekmeler açılınca güncellenir.
// ProfileMeter yalnızca Keşfet kartında, CheckRow yalnızca Mutfağım'da, BadgeCard yalnızca Profil'de.
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { BadgeCard } from "@/ui/BadgeCard";
import { CheckRow } from "@/ui/CheckRow";
import { ProfileMeter } from "@/ui/ProfileMeter";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("@/ui/ProfileMeter", () => {
  const a = jest.requireActual("@/ui/ProfileMeter");
  return { ProfileMeter: jest.fn(a.ProfileMeter) };
});
jest.mock("@/ui/CheckRow", () => {
  const a = jest.requireActual("@/ui/CheckRow");
  return { CheckRow: jest.fn(a.CheckRow) };
});
jest.mock("@/ui/BadgeCard", () => {
  const a = jest.requireActual("@/ui/BadgeCard");
  return { BadgeCard: jest.fn(a.BadgeCard) };
});

const renders = (c: unknown) => (c as jest.Mock).mock.calls.length;
const clear = () => [ProfileMeter, CheckRow, BadgeCard].forEach((m) => (m as unknown as jest.Mock).mockClear());

async function visitAllTabsEndingOnProfil() {
  await renderRouter("./app");
  for (const tab of [/Barista Yolu/, /Mutfağım/, /Profil/]) {
    await fireEvent.press(screen.getByRole("button", { name: tab }));
  }
  clear();
}

beforeEach(() => setDeviceLanguage("tr"));

test("dil değişince yalnızca görünen Profil çizilir", async () => {
  await visitAllTabsEndingOnProfil();
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  expect(renders(BadgeCard)).toBeGreaterThan(0);
  expect(renders(ProfileMeter)).toBe(0);
  expect(renders(CheckRow)).toBe(0);
});

test("tema değişince yalnızca görünen Profil çizilir", async () => {
  await visitAllTabsEndingOnProfil();
  await fireEvent.press(screen.getByRole("radio", { name: "Koyu" }));
  expect(renders(BadgeCard)).toBeGreaterThan(0);
  expect(renders(ProfileMeter)).toBe(0);
  expect(renders(CheckRow)).toBe(0);
});

test("görünmeyen sekme açılınca yeni dille çizilir", async () => {
  await visitAllTabsEndingOnProfil();
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  await fireEvent.press(screen.getByRole("button", { name: /Kitchen/ }));
  expect(renders(CheckRow)).toBeGreaterThan(0);
  expect(screen.getByRole("radio", { name: "Inventory" })).toBeTruthy();
});
