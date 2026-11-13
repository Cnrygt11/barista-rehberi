// SceneCanvas sayaç birimini ve zamanlayıcı halkasını sahneyle tutarlı çizer (C1, C4).
import { render } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { SceneCanvas } from "../SceneCanvas";
import { Counter, Ring } from "../scene/overlay";
import type { AnimationSpec } from "../types";

jest.mock("../scene/overlay", () => ({ Counter: jest.fn(() => null), Ring: jest.fn(() => null) }));
// Sayaç yazı tipleri yüklü sayılsın (Counter yalnızca yazı tipiyle çizilir).
jest.mock("../SceneFonts", () => ({
  useSceneFonts: () => ({ number: {}, unit: {}, label: null }),
  SceneFontsProvider: ({ children }: { children: ReactNode }) => children,
}));

const counterMock = Counter as unknown as jest.Mock;
const ringMock = Ring as unknown as jest.Mock;

const draw = (ui: ReactNode) =>
  render(
    <ThemeProvider>
      <LanguageProvider>{ui}</LanguageProvider>
    </ThemeProvider>,
  );

beforeEach(() => {
  counterMock.mockClear();
  ringMock.mockClear();
});

test("öğütülmüş kahve dökümünde sayaç birimi g", async () => {
  const spec: AnimationSpec = { type: "pour", vessel: "frenchPress", params: { liquid: "grounds", amount: 30 } };
  await draw(<SceneCanvas spec={spec} active />);
  expect(counterMock.mock.calls[counterMock.mock.calls.length - 1][0].unit).toBe("g");
});

test("süt dökümünde sayaç birimi ml", async () => {
  const spec: AnimationSpec = { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200 } };
  await draw(<SceneCanvas spec={spec} active />);
  expect(counterMock.mock.calls[counterMock.mock.calls.length - 1][0].unit).toBe("ml");
});

test("sayaçsız beklemede halka ve sayaç çizilmez", async () => {
  const spec: AnimationSpec = { type: "timer", vessel: "v60", params: { base: ["brewedCoffee"] } };
  await draw(<SceneCanvas spec={spec} active />);
  expect(ringMock).not.toHaveBeenCalled();
  expect(counterMock).not.toHaveBeenCalled();
});

test("buzun üstüne dökümde buz küpleri çizilir", async () => {
  const effects = jest.requireActual<typeof import("../scene/effects")>("../scene/effects");
  const cube = jest.spyOn(effects, "Cube");
  const spec: AnimationSpec = { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 150, base: ["ice"] } };
  await draw(<SceneCanvas spec={spec} active />);
  expect(cube).toHaveBeenCalled();
  cube.mockRestore();
});

// Aşama sonu incelemesi: durağan sahnede (sayaçsız timer) kare saati çalışmaz.
test("durağan bekleme sahnesi statik çizilir (kare saati yok)", async () => {
  const spec: AnimationSpec = { type: "timer", vessel: "v60", params: { base: ["brewedCoffee"], still: true } };
  const view = await draw(<SceneCanvas spec={spec} active />);
  expect(view.getByTestId("scene-static")).toBeTruthy();
});

test("zamanlayıcılı adımda halka çizilir", async () => {
  const spec: AnimationSpec = { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } };
  await draw(<SceneCanvas spec={spec} active timerSec={240} externalProgress={0} />);
  expect(ringMock).toHaveBeenCalled();
});
