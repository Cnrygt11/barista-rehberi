// Ayrı dosya: çakışan act çağrısı React'in test ortamını bozar (adim-cift-dokunma ile aynı neden).
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// İnceleme: "Bu durağı atla"ya çift dokunma iki kez geri gidip sekmelerden çıkmamalı.
test("atla düğmesine çift dokunma bir kez geri döner", async () => {
  setDeviceLanguage("tr");
  const app = await renderRouter("./app", { initialUrl: "/yol" });
  await fireEvent.press(screen.getByRole("button", { name: /^3\. Latte/ }));
  const error = jest.spyOn(console, "error").mockImplementation((msg, ...rest) => {
    if (!String(msg).includes("overlapping act()")) console.warn(msg, ...rest);
  });
  const button = screen.getByRole("button", { name: "Bu durağı atla" });
  await Promise.all([fireEvent.press(button), fireEvent.press(button)]);
  error.mockRestore();
  expect(screen).toHavePathname("/yol");
  expect(app.getRouterState()!.routes.map((r) => r.name)).toEqual(["__root"]);
  expect(app.getRouterState()!.routes[0].state!.routes.map((r) => r.name)).toEqual(["(tabs)"]);
});
