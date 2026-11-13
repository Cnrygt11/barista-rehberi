import { render, renderHook, screen } from "@testing-library/react-native";
import { useFont } from "@shopify/react-native-skia";
import type { ReactNode } from "react";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { SceneCanvas } from "../SceneCanvas";
import { SceneFontsProvider, useSceneFonts } from "../SceneFonts";
import type { AnimationSpec } from "../types";

const POUR: AnimationSpec = { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } };
const TIMER: AnimationSpec = { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } };

const useFontMock = useFont as unknown as jest.Mock;
/** Gerçek bir kaynakla (fontu yüklemeye) yapılan useFont çağrıları. */
const loadCalls = () => useFontMock.mock.calls.filter(([source]) => source != null).length;

function Wrap({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </ThemeProvider>
  );
}

beforeEach(() => {
  useFontMock.mockClear();
  useFontMock.mockImplementation(() => null);
});

describe("SceneFontsProvider", () => {
  // F6: sağlayıcı altındaki sahneler kullanılmayacak yedek sistem fontunu kurmaz.
  test("sağlayıcı içinde sahneler yedek font aramaz (matchFont yalnızca sağlayıcıda)", async () => {
    const skia = jest.requireMock<Record<string, unknown>>("@shopify/react-native-skia");
    const match = jest.spyOn(skia, "matchFont" as never) as unknown as jest.SpyInstance;
    await render(
      <Wrap>
        <SceneFontsProvider>
          <SceneCanvas spec={POUR} active />
          <SceneCanvas spec={TIMER} active />
          <SceneCanvas spec={POUR} active={false} />
        </SceneFontsProvider>
      </Wrap>,
    );
    expect(match).toHaveBeenCalledTimes(3); // sağlayıcının üç fontu
    match.mockRestore();
  });

  test("sağlayıcı içinde üç sahne yalnızca 3 useFont çağrısı yapar", async () => {
    await render(
      <Wrap>
        <SceneFontsProvider>
          <SceneCanvas spec={POUR} active />
          <SceneCanvas spec={TIMER} active />
          <SceneCanvas spec={POUR} active={false} />
        </SceneFontsProvider>
      </Wrap>,
    );
    expect(screen.getAllByLabelText("Step animation")).toHaveLength(3);
    expect(loadCalls()).toBe(3);
  });

  test("font yüklenemezse yedek font döner, çökme yok", async () => {
    const wrapper = ({ children }: { children: ReactNode }) => <SceneFontsProvider>{children}</SceneFontsProvider>;
    const { result } = await renderHook(() => useSceneFonts(), { wrapper });
    expect(result.current.number).toBeDefined();
    expect(result.current.unit).toBeDefined();
    expect(result.current.label).toBeDefined();
    expect(typeof result.current.number.getTextWidth).toBe("function");
  });

  test("sağlayıcı dışında SceneCanvas yine çizilir", async () => {
    await render(
      <Wrap>
        <SceneCanvas spec={POUR} active />
      </Wrap>,
    );
    expect(screen.getByLabelText("Step animation")).toBeTruthy();
    expect(loadCalls()).toBe(3);
  });
});
