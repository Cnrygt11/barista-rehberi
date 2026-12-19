import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { SceneFontsProvider } from "@/animation/SceneFonts";
import type { Step } from "@/content/types";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { StepPage } from "../StepPage";

import * as playback from "@/animation/useScenePlayback";
import { createTimer, start } from "@/domain/timer";

const noop = () => {};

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

// İnceleme: süreli ama zamanlayıcı türünde olmayan adımda (espresso çekimi) saat tiki sahneyi yeniden çizmez;
// halka paylaşılan değerle ilerler.
test("süreli adımda zamanlayıcı tiki sahneyi yeniden çizmez", async () => {
  const spy = jest.spyOn(playback, "useScenePlayback");
  const step: Step = { text: T, animation: { type: "extract", vessel: "machine", params: { amount: 36 } }, timerSec: 30 };
  const timer = start(createTimer(30), 0);
  const page = (now: number) => (
    <StepPage step={step} number={1} total={1} active renderScene timer={timer} now={now} onTimer={noop} />
  );
  const view = await render(page(1000), { wrapper: Providers });
  const before = spy.mock.calls.length;
  await view.rerender(page(2000));
  await view.rerender(page(3000));
  expect(spy.mock.calls.length).toBe(before);
  spy.mockRestore();
});
