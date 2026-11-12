import { render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { levelFor } from "@/domain/progression";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { XpBar } from "../XpBar";

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);

test("level aralığında ilerleme değeri", async () => {
  await render(<XpBar xp={105} level={levelFor(105)} />, { wrapper: Providers });
  const bar = await screen.findByRole("progressbar");
  expect(bar.props.accessibilityValue).toEqual({ min: 100, max: 300, now: 105 });
});
