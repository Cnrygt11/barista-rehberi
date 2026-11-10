import { renderRouter, screen } from "expo-router/testing-library";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

beforeEach(() => setDeviceLanguage("tr"));

// app/ klasörünü gerçek rotalarla yükler
test("dört sekme Türkçe adlarıyla görünür", async () => {
  await renderRouter("./app");
  for (const label of ["Keşfet", "Barista Yolu", "Mutfağım", "Profil"]) {
    expect(screen.getAllByText(label).length).toBeGreaterThan(0);
  }
});
