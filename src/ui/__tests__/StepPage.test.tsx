import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { SceneFontsProvider } from "@/animation/SceneFonts";
import type { Step } from "@/content/types";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { StepPage } from "../StepPage";

const Providers = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <LanguageProvider>
      <SceneFontsProvider>{children}</SceneFontsProvider>
    </LanguageProvider>
  </ThemeProvider>
);

const T = { tr: "x", en: "x" };
const draw = (step: Step) =>
  render(<StepPage step={step} number={1} total={1} active renderScene onTimer={() => {}} />, { wrapper: Providers });

beforeEach(() => setDeviceLanguage("tr"));

test("oynayan sahnede tekrar oynat düğmesi var", async () => {
  await draw({ text: T, animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 100 } } });
  expect(screen.getByRole("button", { name: "Tekrar oynat" })).toBeTruthy();
});

// Durağan bekleme sahnesinde oynatılacak bir şey yok (C4).
test("durağan bekleme sahnesinde tekrar oynat düğmesi yok", async () => {
  await draw({ text: T, animation: { type: "timer", vessel: "v60", params: { base: ["brewedCoffee"], still: true } } });
  expect(screen.queryByRole("button", { name: "Tekrar oynat" })).toBeNull();
});
