import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { NotFound } from "../NotFound";

jest.mock("react-native-safe-area-context", () => ({
  ...jest.requireActual("react-native-safe-area-context"),
  useSafeAreaInsets: () => ({ top: 40, bottom: 0, left: 0, right: 0 }),
}));

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);

beforeEach(() => setDeviceLanguage("tr"));

test("mesaj ve Geri dön gösterir, basınca onBack", async () => {
  const onBack = jest.fn();
  await render(<NotFound onBack={onBack} />, { wrapper: Providers });
  expect(await screen.findByText("Kahve bulunamadı")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Geri dön" }));
  expect(onBack).toHaveBeenCalledTimes(1);
});
