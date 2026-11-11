import { act, fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import { StyleSheet } from "react-native";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setSystemScheme } from "@/test-utils/themeMocks";
import { PALETTES } from "@/theme/palette";

// Gerçek PagerView bütün sayfaları bağlı tutar; ortak taklit yalnızca seçili
// sayfayı çizer. Burada bütün sayfalar çizilir ki görünmeyen sayfaların
// yeniden çizimi ölçülebilsin.
jest.mock("react-native-pager-view", () => {
  const React = require("react");
  const { View } = require("react-native");
  type MockPagerProps = {
    onPageSelected?: (e: { nativeEvent: { position: number } }) => void;
    initialPage?: number;
    children?: unknown;
  };
  const PagerView = React.forwardRef(
    ({ onPageSelected, initialPage: _initialPage, children, ...rest }: MockPagerProps, ref: unknown) => {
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

const CHIP = "Zamanlayıcı çalışıyor, adıma dön";

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

const bgOf = (el: { props: { style?: unknown } }) =>
  StyleSheet.flatten(el.props.style as never)?.backgroundColor;

/** Sayfa sırasıyla her sahnenin Canvas'ının şimdiye kadarki çizim sayısı. */
const sceneRenders = () =>
  screen
    .getAllByTestId(/^scene/)
    .map((scene) => within(scene).getByTestId("skia-canvas").props.renders as number);

beforeEach(() => setDeviceLanguage("tr"));
afterEach(() => jest.useRealTimers());

// latte makine: adım 1 timerSec 30, adım 2–3 zamanlayıcısız.
const open = () => renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });

test("zamanlayıcı tikinde zamanlayıcısız sayfaların sahnesi yeniden çizilmez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  const before = sceneRenders();
  expect(before).toHaveLength(3);
  await advance(1000); // 4 tik
  const after = sceneRenders();
  expect(after[1] - before[1]).toBe(0);
  expect(after[2] - before[2]).toBe(0);
  // memo zamanlayıcı göstergesini dondurmaz
  expect(screen.getByText("0:29")).toBeTruthy();
});

test("başka sayfadayken hap her tikte güncellenir", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  await advance(1000);
  expect(screen.getByLabelText(CHIP)).toHaveTextContent(/0:29/);
  await advance(1000);
  expect(screen.getByLabelText(CHIP)).toHaveTextContent(/0:28/);
});

test("Adım Modu açıkken sistem teması değişince sayfalar koyu paleti kullanır", async () => {
  await open();
  expect(bgOf(screen.getByTestId("adim-ekran"))).toBe(PALETTES.light.bg);
  await act(async () => setSystemScheme("dark"));
  expect(bgOf(screen.getByTestId("adim-ekran"))).toBe(PALETTES.dark.bg);
  expect(bgOf(screen.getAllByTestId(/^scene/)[0])).toBe(PALETTES.dark.surface);
});
