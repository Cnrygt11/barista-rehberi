import { act, fireEvent, render, renderHook, screen } from "@testing-library/react-native";
import type { ReactNode } from "react";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setReducedMotion } from "@/test-utils/motionMocks";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { SceneCanvas } from "../SceneCanvas";
import { labelLayout } from "../scene/layers";
import { PALETTES } from "@/theme/palette";
import { TAMPER, VESSELS, streamSource } from "../vessels";
import { Path } from "@shopify/react-native-skia";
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

  test.each([
    ["pour", POUR],
    ["bloom", { type: "bloom", vessel: "v60", params: { amount: 60 } } as AnimationSpec],
  ])("%s akışının kaynağı kabın üstünde çizilir", async (_t, spec) => {
    (Path as unknown as jest.Mock).mockClear();
    await draw(<SceneCanvas spec={spec} active />);
    const shape = streamSource(spec.type, VESSELS[spec.vessel])!.shape!;
    const drawn = (Path as unknown as jest.Mock).mock.calls.map(([props]) => props.path);
    expect(drawn).toContainEqual(expect.objectContaining({ svg: shape }));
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
const pathProps = () => (Path as unknown as jest.Mock).mock.calls.map(([props]) => props);

describe("makinede tamp", () => {
  const TAMP: AnimationSpec = { type: "press", vessel: "machine", params: { base: ["grounds"] } };

  test("tamper çizilir ve pistonla aşağı iner", async () => {
    setReducedMotion(true); // ilerleme dış değeri geçişsiz izler
    const ys: number[] = [];
    for (const ext of [0, 0.5, 1]) {
      (Path as unknown as jest.Mock).mockClear();
      const { unmount } = await draw(<SceneCanvas spec={TAMP} active externalProgress={ext} />);
      const tamper = pathProps().filter((p) => p.path?.svg === TAMPER);
      expect(tamper.length).toBeGreaterThan(0);
      const steps = val(tamper[tamper.length - 1].transform) as { translateY?: number }[];
      ys.push(steps.find((s) => s.translateY !== undefined)!.translateY!);
      await unmount();
    }
    expect(ys[1]).toBeGreaterThan(ys[0]);
    expect(ys[2]).toBeGreaterThan(ys[1]);
  });

  test("kahve tozu fincanda değil, portafiltrede çizilir", async () => {
    const skia = jest.requireMock<Record<string, unknown>>("@shopify/react-native-skia");
    const rect = jest.spyOn(skia, "Rect" as never) as unknown as jest.SpyInstance;
    (Path as unknown as jest.Mock).mockClear();
    await draw(<SceneCanvas spec={TAMP} active />);
    const grounds = PALETTES.light.scene.grounds;
    const cup = VESSELS.machine.inner;
    const inCup = rect.mock.calls
      .map(([props]) => props)
      .filter((p) => val(p.color) === grounds && Number(val(p.y)) + Number(val(p.height)) > cup.top);
    expect(inCup).toEqual([]);
    const puck = pathProps().filter((p) => p.color === grounds);
    expect(puck.length).toBeGreaterThan(0);
    rect.mockRestore();
  });

  test("french press pistonunda tamper yok", async () => {
    (Path as unknown as jest.Mock).mockClear();
    await draw(<SceneCanvas spec={{ type: "press", vessel: "frenchPress", params: { base: ["brewedCoffee"] } }} active />);
    expect(pathProps().filter((p) => p.path?.svg === TAMPER)).toEqual([]);
  });
});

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

describe("labelLayout", () => {
  const inner = VESSELS.v60.inner;

  test("ince katmanın adı görünmez, kalınınki görünür", () => {
    const out = labelLayout({ vessel: "v60", layers: [{ liquid: "grounds", from: 0, to: 0.3 }, { liquid: "crema", from: 0.3, to: 0.33 }] }, inner);
    expect(out[0].alpha).toBe(1);
    expect(out[1].alpha).toBe(0);
  });

  test("yakın adlar üst üste binmez", () => {
    const out = labelLayout({ vessel: "v60", layers: [{ liquid: "grounds", from: 0, to: 0.1 }, { liquid: "water", from: 0.1, to: 0.2 }] }, inner);
    expect(out[0].y - out[1].y).toBeGreaterThanOrEqual(14);
  });
});
