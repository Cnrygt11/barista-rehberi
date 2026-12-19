import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setReducedMotion } from "@/test-utils/motionMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { SceneCanvas } from "../SceneCanvas";
import { ANIMATION_TYPES } from "../types";
import type { AnimationSpec } from "../types";
import { getPart, sceneAt } from "../timelines";
import { composeScene, useScenePlayback } from "../useScenePlayback";

const POUR: AnimationSpec = { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } };
const TIMER: AnimationSpec = { type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } };

function Wrap({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>{children}</LanguageProvider>
    </ThemeProvider>
  );
}

const draw = (ui: ReactNode) => render(<Wrap>{ui}</Wrap>);

describe("SceneCanvas", () => {
  test("ekran okuyucu etiketi", async () => {
    await draw(<SceneCanvas spec={POUR} active />);
    expect(screen.getByLabelText("Step animation")).toBeTruthy();
  });

  test("ekran okuyucu etiketi Türkçe", async () => {
    setDeviceLanguage("tr");
    await draw(<SceneCanvas spec={POUR} active />);
    expect(screen.getByLabelText("Adım animasyonu")).toBeTruthy();
  });

  test("animasyonlar azaltılınca statik", async () => {
    setReducedMotion(true);
    await draw(<SceneCanvas spec={POUR} active />);
    expect(screen.getByTestId("scene-static")).toBeTruthy();
  });

  test("normalde animasyonlu", async () => {
    await draw(<SceneCanvas spec={POUR} active />);
    expect(screen.getByTestId("scene")).toBeTruthy();
  });

  test("bilinmeyen tip çökmez", async () => {
    const odd = { type: "teleport", vessel: "cup", params: {} } as unknown as AnimationSpec;
    await draw(<SceneCanvas spec={odd} active />);
    expect(screen.getByTestId("scene")).toBeTruthy();
  });

  test("bilinmeyen kap çökmez", async () => {
    const odd = { type: "pour", vessel: "bucket", params: { liquid: "water", amount: 50 } } as unknown as AnimationSpec;
    await draw(<SceneCanvas spec={odd} active />);
    expect(screen.getByTestId("scene")).toBeTruthy();
  });

  test.each(ANIMATION_TYPES)("%s her iki temada çizilir", async (type) => {
    const spec = { type, vessel: "glass", params: { liquid: "syrup", amount: 30, base: ["espresso", "milk"] } } as unknown as AnimationSpec;
    await draw(<SceneCanvas spec={spec} active timerSec={60} externalProgress={type === "timer" ? 0.5 : undefined} />);
    expect(screen.getByTestId("scene")).toBeTruthy();
  });

  test("tekrar oynatma ref'i verilir", async () => {
    const ref: { current: (() => void) | null } = { current: null };
    await draw(<SceneCanvas spec={POUR} active onReplayRef={ref} />);
    expect(typeof ref.current).toBe("function");
    await act(async () => ref.current!());
  });
});

describe("sahne boyutu", () => {
  const scaleOf = (group: jest.SpyInstance) => {
    const roots = group.mock.calls
      .map(([props]) => val(props.transform) as { scale?: number }[] | undefined)
      .filter((t) => Array.isArray(t) && t[0]?.scale !== undefined);
    return roots[0]![0].scale;
  };

  test("Canvas'a onSize verilmez (Skia her karede ölçmesin)", async () => {
    await draw(<SceneCanvas spec={POUR} active />);
    // Skia taklidinde Canvas düz View: verilen prop'lar ana makinede görünür
    const [canvas] = screen.getByTestId("scene").children as unknown as { props: object }[];
    expect(canvas.props).not.toHaveProperty("onSize");
  });

  test("kart yerleşince sahne genişliğe göre ölçeklenir", async () => {
    const skia = jest.requireMock<Record<string, unknown>>("@shopify/react-native-skia");
    const group = jest.spyOn(skia, "Group" as never) as unknown as jest.SpyInstance;
    await draw(<SceneCanvas spec={POUR} active />);
    await act(async () => {
      fireEvent(screen.getByTestId("scene"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 640, height: 480 } } });
    });
    expect(scaleOf(group)).toBe(2);
    group.mockRestore();
  });
});

// Skia taklidindeki çizim çağrıları: türetilmiş değerler `.value` ile okunur.
const val = (x: unknown): unknown => (x !== null && typeof x === "object" && "value" in x ? (x as { value: unknown }).value : x);
describe("useScenePlayback", () => {
  test("aktif değilken ilerleme 0'da bekler", async () => {
    const { result } = await renderHook(() => useScenePlayback(POUR, { active: false }));
    expect(result.current.progress.value).toBe(0);
    expect(result.current.isStatic).toBe(false);
  });

  test("animasyonlar azaltılınca ilerleme 1, statik", async () => {
    setReducedMotion(true);
    const { result } = await renderHook(() => useScenePlayback(POUR, { active: true }));
    expect(result.current.progress.value).toBe(1);
    expect(result.current.isStatic).toBe(true);
  });

  test("animasyonlar azaltılınca dış ilerlemeyi geçişsiz izler", async () => {
    setReducedMotion(true);
    const { result, rerender } = await renderHook(
      (p: { ext: number }) => useScenePlayback(TIMER, { active: true, externalProgress: p.ext }),
      { initialProps: { ext: 0 } },
    );
    expect(result.current.progress.value).toBe(0);
    await rerender({ ext: 0.4 });
    expect(result.current.progress.value).toBe(0.4);
  });

  // Temizlik turu: boşta hiçbir şey değişmeyen sahnede kare saati açılmaz.
  test.each([
    ["buz", { type: "ice", vessel: "glass", params: { base: ["milk"] } } as AnimationSpec, false],
    ["soğuk döküm", { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 150, cold: true } } as AnimationSpec, false],
    ["sıcak döküm", POUR, true],
    ["köpürtme", { type: "froth", vessel: "pitcher", params: {} } as AnimationSpec, true],
  ])("%s: döngü %s", async (_name, spec, loops) => {
    const { result } = await renderHook(() => useScenePlayback(spec, { active: true }));
    expect(result.current.looping).toBe(loops);
  });

  test("aktif olmayan sayfa döngüye girmez", async () => {
    const { result } = await renderHook(() => useScenePlayback(POUR, { active: false }));
    expect(result.current.looping).toBe(false);
  });

  test("dış ilerleme aktif olmasa da izlenir", async () => {
    setReducedMotion(true);
    const { result } = await renderHook(() => useScenePlayback(TIMER, { active: false, externalProgress: 0.25 }));
    expect(result.current.progress.value).toBe(0.25);
  });
});

// kayan nokta artıkları (ör. sin(3π)) eşitliği bozmasın
const rounded = (v: unknown): unknown =>
  JSON.parse(JSON.stringify(v, (_k, x) => (typeof x === "number" ? Math.round(x * 1e6) / 1e6 + 0 : x)));

describe("composeScene", () => {
  const SPECS: AnimationSpec[] = [
    POUR,
    { type: "extract", vessel: "machine", params: { amount: 36 } },
    { type: "froth", vessel: "pitcher", params: { amount: 200 } },
    { type: "bloom", vessel: "v60", params: { amount: 60 } },
    { type: "ice", vessel: "glass", params: { base: ["espresso"] } },
    { type: "steam", vessel: "cup", params: { base: ["espresso", "milk"] } },
    { type: "stir", vessel: "glass", params: { base: ["espresso", "milk"] } },
    { type: "drizzle", vessel: "cup", params: { liquid: "chocolate", base: ["milk"] } },
    { type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } },
    { type: "grind", vessel: "grinder", params: { amount: 18 } },
    TIMER,
  ];

  test.each(SPECS.map((s) => [s.type, s] as const))("%s oynarken zaman çizelgesidir", (_t, spec) => {
    expect(composeScene(spec, 0.4, 3, {}, true)).toEqual(sceneAt(spec, 0.4, {}));
  });

  test.each(SPECS.map((s) => [s.type, s] as const))("%s döngüye sıçramadan geçer", (_t, spec) => {
    expect(rounded(composeScene(spec, 1, 0, { timerSec: 60 }, true))).toEqual(rounded(sceneAt(spec, 1, { timerSec: 60 })));
  });

  test("döngüde idle anahtarları ezer, katmanlar korunur", () => {
    const spec = SPECS[5]; // steam
    const idle = getPart("steam")!.idle(spec, 2);
    const s = composeScene(spec, 1, 2, {}, true);
    expect(s.steam).toBe(idle.steam);
    expect(s.layers).toEqual(sceneAt(spec, 1).layers);
  });

  test("döngü kapalıyken son kare", () => {
    const spec = SPECS[5];
    expect(composeScene(spec, 1, 2, {}, false)).toEqual(sceneAt(spec, 1));
  });

  test("bilinmeyen tip boş kap", () => {
    const odd = { type: "teleport", vessel: "cup" } as unknown as AnimationSpec;
    expect(composeScene(odd, 1, 2, {}, true)).toEqual({ vessel: "cup", layers: [] });
  });
});
