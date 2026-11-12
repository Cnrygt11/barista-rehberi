import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { BADGES } from "@/content/badges";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { BadgeCard } from "../BadgeCard";

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);
const badge = (id: string) => BADGES.find((b) => b.id === id)!;

beforeEach(() => setDeviceLanguage("tr"));

test("kazanılmış rozet etiketi", async () => {
  await render(<BadgeCard badge={badge("ilk-fincan")} earned />, { wrapper: Providers });
  expect(await screen.findByLabelText("İlk Fincan, kazanıldı")).toBeTruthy();
});

test("kazanılmamış rozet etiketi açıklamayla", async () => {
  await render(<BadgeCard badge={badge("gezgin")} earned={false} />, { wrapper: Providers });
  expect(await screen.findByLabelText("Gezgin, kazanılmadı. 15 farklı kahve yap")).toBeTruthy();
});

test("İngilizce", async () => {
  setDeviceLanguage("en");
  await render(<BadgeCard badge={badge("gezgin")} earned={false} />, { wrapper: Providers });
  expect(await screen.findByLabelText("Globetrotter, not earned. Make 15 different coffees")).toBeTruthy();
});
