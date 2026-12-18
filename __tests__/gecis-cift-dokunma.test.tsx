import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

test.each([
  ["/kahve/latte", "Yapmaya başla", "kahve/[id]/adim"],
  ["/profil", "Rozetler 0 / 27", "rozetler"],
])("%s ekranında çift dokunma tek ekran açar", async (initialUrl, name, target) => {
  setDeviceLanguage("tr");
  const app = await renderRouter("./app", { initialUrl });
  const routes = () => app.getRouterState()!.routes[0].state!.routes.map((r) => r.name);
  const before = routes();
  const button = screen.getByRole("button", { name });
  // İki dokunmayı ekran geçişi çizilmeden aynı turda ilet.
  await act(async () => {
    await fireEvent.press(button);
    await fireEvent.press(button);
  });
  expect(routes()).toEqual([...before, target]);
});
