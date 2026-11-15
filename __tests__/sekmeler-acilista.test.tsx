// Telefonda (2026-11-15): tembel yüklenen bir sekme, Detay kapanırken aynı anda oluşturulunca Android'de
// görünür katmana bağlanmıyordu (Mutfağım hiç açılmamışken "Alışveriş listesini aç" → boş ekran) ve
// her sekmenin ilk açılışı gecikiyordu. Sekmeler açılışta oluşturulur.
import { renderRouter } from "expo-router/testing-library";

import { CheckDot } from "@/ui/CheckDot";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

jest.mock("@/ui/CheckDot", () => {
  const a = jest.requireActual("@/ui/CheckDot");
  return { CheckDot: jest.fn(a.CheckDot) };
});

test("Mutfağım hiç açılmadan uygulama açılışında oluşturulur", async () => {
  setDeviceLanguage("tr");
  await renderRouter("./app");
  // CheckDot yalnızca Mutfağım satırlarında (ve Detay'da) çizilir; Keşfet'te yok.
  expect((CheckDot as unknown as jest.Mock).mock.calls.length).toBeGreaterThan(0);
});
