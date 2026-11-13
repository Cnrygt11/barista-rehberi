// B5: zamanlayıcı tiki yalnızca sayacı çalışan sayfayı yeniden çizer; boştaki sayaçlı sayfa çizilmez.
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";

import type { Recipe } from "@/content/types";
import { FIXTURE_RECIPES } from "@/test-utils/catalogFixture";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { TimerBlock } from "@/ui/TimerBlock";

// İki zamanlayıcılı tarif: test kataloğundaki Latte (makine) adımlarından türetilir; 1. adım 30 sn
// (fixture), 2. adıma 60 sn eklenir. Tarif modülü setup'ta (userStore üzerinden) zaten yüklendiği için
// yeniden taklit edilemez: tarif bu dosyanın süresince test kataloğu dizisine eklenir, dosya değişmez.
const latte = FIXTURE_RECIPES.find((r) => r.id === "latte")!;
const makine = latte.methods[0];
const TWO_TIMERS: Recipe = {
  ...latte,
  id: "iki-sayac",
  methods: [{ ...makine, steps: [makine.steps[0], { ...makine.steps[1], timerSec: 60 }, makine.steps[2]] }],
};
beforeAll(() => (FIXTURE_RECIPES as Recipe[]).push(TWO_TIMERS));
afterAll(() => (FIXTURE_RECIPES as Recipe[]).pop());

// Bütün sayfalar çizilir (adim-render.test ile aynı taklit): görünmeyen sayfanın çizimi ölçülebilir.
jest.mock("react-native-pager-view", () => {
  const React = require("react");
  const { View } = require("react-native");
  const PagerView = React.forwardRef(
    (
      { onPageSelected, initialPage: _i, children, ...rest }: { onPageSelected?: (e: unknown) => void; initialPage?: number; children?: unknown },
      ref: unknown,
    ) => {
      const onSelected = React.useRef(onPageSelected);
      onSelected.current = onPageSelected;
      React.useImperativeHandle(ref, () => {
        const setPage = (i: number) => onSelected.current?.({ nativeEvent: { position: i } });
        return { setPage, setPageWithoutAnimation: setPage, setScrollEnabled: () => {} };
      });
      return React.createElement(View, rest, children);
    },
  );
  return { __esModule: true, default: PagerView };
});

jest.mock("@/ui/TimerBlock", () => {
  const actual = jest.requireActual("@/ui/TimerBlock");
  return { TimerBlock: jest.fn(actual.TimerBlock) };
});
const blockMock = TimerBlock as unknown as jest.Mock;
/** 60 sn'lik (boştaki) zamanlayıcının TimerBlock çizim sayısı. */
const idleBlockRenders = () => blockMock.mock.calls.filter(([props]) => props.state.totalMs === 60_000).length;

beforeEach(() => setDeviceLanguage("tr"));
afterEach(() => jest.useRealTimers());

test("çalışan sayacın tiki boştaki sayaçlı sayfayı yeniden çizmez", async () => {
  jest.useFakeTimers();
  await renderRouter("./app", { initialUrl: "/kahve/iki-sayac/adim" });
  await fireEvent.press(screen.getAllByRole("button", { name: "Başlat" })[0]);
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  blockMock.mockClear();

  await act(async () => {
    jest.advanceTimersByTime(1000); // 4 tik
  });
  expect(idleBlockRenders()).toBe(0);
  // Çalışan sayaç akmaya devam eder: kendi sayfasında ve hapta.
  expect(screen.getAllByText("0:29")).toHaveLength(2);
  expect(screen.getByText("1:00")).toBeTruthy();
});

test("boştaki sayaç başlatılınca kendi sayfası her tikte güncellenir", async () => {
  jest.useFakeTimers();
  await renderRouter("./app", { initialUrl: "/kahve/iki-sayac/adim" });
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  await fireEvent.press(screen.getAllByRole("button", { name: "Başlat" })[1]);
  await act(async () => {
    jest.advanceTimersByTime(2000);
  });
  expect(screen.getByText("0:58")).toBeTruthy();
});
