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
    // Yer tutucu ekran okuyucudan gizli: sorgu gizlileri de saymalı.
    .getAllByTestId(/^scene(-static)?$|^scene-placeholder$/, { includeHiddenElements: true })
    // Yer tutucunun Canvas'ı yok: hiç çizilmez.
    .map((scene) => within(scene).queryByTestId("skia-canvas")?.props.renders ?? 0);

beforeEach(() => setDeviceLanguage("tr"));
afterEach(() => jest.useRealTimers());

// latte makine: adım 1 timerSec 30, adım 2–3 zamanlayıcısız.
const open = () => renderRouter("./app", { initialUrl: "/kahve/latte/adim?yontem=makine" });

test("zamanlayıcı tikinde zamanlayıcısız sayfaların sahnesi yeniden çizilmez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  // Sahne penceresi görünen sayfanın komşularıyla sınırlı: orta sayfadayken
  // üç sayfanın da gerçek sahnesi bağlıdır (yer tutucu kalmaz), zamanlayıcı çalışır.
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  const before = sceneRenders();
  expect(before).toHaveLength(3);
  expect(before.every((n) => n > 0)).toBe(true); // hiçbiri yer tutucu değil
  await advance(1000); // 4 tik
  const after = sceneRenders();
  expect(after[1] - before[1]).toBe(0);
  expect(after[2] - before[2]).toBe(0);
  await fireEvent.press(screen.getByLabelText(CHIP));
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

const openFrench = () => renderRouter("./app", { initialUrl: "/kahve/french-press/adim" });
const sceneCount = () => screen.queryAllByTestId(/^scene(-static)?$/).length;
const placeholderCount = () => screen.queryAllByTestId("scene-placeholder", { includeHiddenElements: true }).length;

test("yalnızca görünen sayfa ve komşuları sahne çizer", async () => {
  await openFrench();
  // 5 adım, görünen 0: sahneler 0 ve 1
  expect(sceneCount()).toBe(2);
  expect(placeholderCount()).toBe(3);
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  // görünen 2: sahneler 1, 2 ve 3
  expect(sceneCount()).toBe(3);
  expect(placeholderCount()).toBe(2);
});

test("hapla uzak sayfaya atlayınca sahne çizilir ve baştan oynar", async () => {
  await openFrench();
  for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByRole("button", { name: "İleri" }));
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" })); // 4. adım (zamanlayıcı)
  for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByRole("button", { name: "Geri" }));
  // görünen 0: 3. sayfa uzakta, yer tutucu
  expect(sceneCount()).toBe(2);
  await fireEvent.press(screen.getByLabelText(CHIP));
  // görünen 3: sayfa 2, 3, 4 sahne çizer; 3. sayfanın sahnesi var
  expect(sceneCount()).toBe(3);
  expect(placeholderCount()).toBe(2);
  expect(screen.getAllByTestId(/^scene(-static)?$/).length).toBe(3);
});
