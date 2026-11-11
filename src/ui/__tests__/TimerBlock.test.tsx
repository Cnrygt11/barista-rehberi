import { fireEvent, render, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { PALETTES } from "@/theme/palette";
import { createTimer, pause, start, tick, type TimerState } from "@/domain/timer";
import { TimerBlock } from "../TimerBlock";
import { TimerChip } from "../TimerChip";

const Providers = ({ children }: { children: ReactNode }) => (
  <LanguageProvider>
    <ThemeProvider>{children}</ThemeProvider>
  </LanguageProvider>
);

beforeEach(() => setDeviceLanguage("tr"));

async function renderBlock(state: TimerState, now = 0) {
  const fns = { onStart: jest.fn(), onPause: jest.fn(), onResume: jest.fn(), onReset: jest.fn() };
  await render(<TimerBlock state={state} now={now} {...fns} />, { wrapper: Providers });
  return fns;
}

describe("TimerBlock", () => {
  test("idle: süre ve Başlat, Sıfırla yok", async () => {
    const fns = await renderBlock(createTimer(240));
    expect(await screen.findByText("4:00")).toBeTruthy();
    await fireEvent.press(screen.getByText("Başlat"));
    expect(fns.onStart).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Sıfırla")).toBeNull();
  });

  test("running: Duraklat ve Sıfırla", async () => {
    const fns = await renderBlock(start(createTimer(240), 0), 60_000);
    expect(await screen.findByText("3:00")).toBeTruthy();
    await fireEvent.press(screen.getByText("Duraklat"));
    expect(fns.onPause).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText("Sıfırla"));
    expect(fns.onReset).toHaveBeenCalledTimes(1);
  });

  test("paused: Devam", async () => {
    const fns = await renderBlock(pause(start(createTimer(240), 0), 60_000));
    expect(await screen.findByText("3:00")).toBeTruthy();
    await fireEvent.press(screen.getByText("Devam"));
    expect(fns.onResume).toHaveBeenCalledTimes(1);
  });

  test("done: Bitti yazar, Sıfırla görünür", async () => {
    const done = tick(start(createTimer(240), 0), 999_999).state;
    await renderBlock(done, 999_999);
    expect(await screen.findByText("Bitti")).toBeTruthy();
    expect(screen.queryByText("0:00")).toBeNull();
    expect(await screen.findByText("Sıfırla")).toBeTruthy();
  });

  test("Sıfırla hapı surface blokta track zeminiyle seçilir", async () => {
    await renderBlock(start(createTimer(240), 0), 1000);
    const style = StyleSheet.flatten(screen.getByRole("button", { name: "Sıfırla" }).props.style);
    expect(style.backgroundColor).toBe(PALETTES.light.track);
  });
});

describe("TimerChip", () => {
  test("kalan süreyi gösterir, etiket ve dokunma", async () => {
    const onPress = jest.fn();
    await render(<TimerChip remainingMs={61_000} done={false} onPress={onPress} />, { wrapper: Providers });
    expect(await screen.findByText("1:01")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Zamanlayıcı çalışıyor, adıma dön"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test("done iken Bitti yazar", async () => {
    await render(<TimerChip remainingMs={0} done onPress={jest.fn()} />, { wrapper: Providers });
    expect(await screen.findByText("Bitti")).toBeTruthy();
  });
});
