// Ayrı dosya: çakışan act çağrısı React'in test ortamını bozar (adim-cift-dokunma ile aynı neden).
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

test("uygula düğmesine çift dokunma Detay'ı bir kez açar", async () => {
  setDeviceLanguage("tr");
  // Önceki duraklar geçilmiş: latte uygulanabilir.
  useUserStore.setState({ skipped: { ids: ["french-press", "espresso"], updatedAt: 1 } });
  const app = await renderRouter("./app", { initialUrl: "/yol/latte" });
  const error = jest.spyOn(console, "error").mockImplementation((msg, ...rest) => {
    if (!String(msg).includes("overlapping act()")) console.warn(msg, ...rest);
  });
  const button = screen.getByRole("button", { name: "Latte yaparak uygula" });
  await Promise.all([fireEvent.press(button), fireEvent.press(button)]);
  error.mockRestore();
  expect(app.getRouterState()!.routes[0].state!.routes.map((r) => r.name)).toEqual(["yol/[id]", "kahve/[id]/index"]);
});
