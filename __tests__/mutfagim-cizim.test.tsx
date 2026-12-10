// Temizlik turu: Mutfağım'da bir öğeye dokununca yalnızca o satır yeniden çizilir.
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { CheckDot } from "@/ui/CheckDot";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("@/ui/CheckDot", () => {
  const a = jest.requireActual("@/ui/CheckDot");
  return { CheckDot: jest.fn(a.CheckDot) };
});

// 2026-12-10: dokununca önce "nereye eklensin?" sorulur; pencere satırları yeniden çizmez.
test("envanterde işaretleme yalnızca o satırı çizer", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app", { initialUrl: "/mutfagim" });
  (CheckDot as unknown as jest.Mock).mockClear();
  await fireEvent.press(screen.getByRole("checkbox", { name: "Süt" }));
  expect((CheckDot as unknown as jest.Mock).mock.calls).toEqual([]);
  await fireEvent.press(screen.getByRole("button", { name: "Mutfağıma ekle" }));
  expect((CheckDot as unknown as jest.Mock).mock.calls).toEqual([[{ checked: true }, undefined]]);
});
