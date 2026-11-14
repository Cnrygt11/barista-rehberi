// Ayrı dosya: çakışan act çağrısı React'in test ortamını bozar (adim-cift-dokunma ile aynı neden).
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

/** İki dokunma ilk yeniden çizimden önce gelir (telefonda olduğu gibi). */
async function doubleTap(name: RegExp | string) {
  const error = jest.spyOn(console, "error").mockImplementation((msg, ...rest) => {
    if (!String(msg).includes("overlapping act()")) console.warn(msg, ...rest);
  });
  const button = screen.getAllByRole("button", { name })[0];
  await Promise.all([fireEvent.press(button), fireEvent.press(button)]);
  error.mockRestore();
}

test("Yol durağına çift dokunma Detay'ı bir kez açar", async () => {
  setDeviceLanguage("tr");
  const app = await renderRouter("./app", { initialUrl: "/yol" });
  await doubleTap(/^2\. Espresso/);
  expect(app.getRouterState()!.routes[0].state!.routes.map((r) => r.name)).toEqual(["(tabs)", "kahve/[id]/index"]);
});
