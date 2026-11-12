// Ayrı dosya: çakışan act çağrısı React'in test ortamını bozar, sonraki testler çizilemez.
// Jest her dosyayı ayrı ortamda koştuğu için bozulma başka testlere sızmaz.
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { celebrate } from "@/feedback/celebrate";
import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setReducedMotion } from "@/test-utils/motionMocks";

jest.mock("@/feedback/celebrate", () => ({ celebrate: jest.fn(() => Promise.resolve()) }));
jest.mock("@/feedback/alert", () => ({ alertTimerDone: jest.fn(() => Promise.resolve()) }));

test("Yaptım'a çift dokunma tek kayıt", async () => {
  setDeviceLanguage("tr");
  setReducedMotion(true);
  await renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));

  // İki dokunma ilk yeniden çizimden önce gelir (telefonda olduğu gibi): fireEvent'ler beklenmeden
  // başlatılır, ikisi de işleyiciye ulaşır. Çakışan act uyarısı kasıtlı; yalnızca o susturulur.
  const error = jest.spyOn(console, "error").mockImplementation((msg, ...rest) => {
    if (!String(msg).includes("overlapping act()")) console.warn(msg, ...rest);
  });
  const button = screen.getByRole("button", { name: "Yaptım!" });
  await Promise.all([fireEvent.press(button), fireEvent.press(button)]);
  error.mockRestore();

  expect(useUserStore.getState().completions).toHaveLength(1);
  expect(celebrate as jest.Mock).toHaveBeenCalledTimes(1);
});
