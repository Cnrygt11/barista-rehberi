import { Path } from "@shopify/react-native-skia";
import { useKeepAwake } from "expo-keep-awake";
import { router } from "expo-router";
import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { AppState, StyleSheet } from "react-native";

import { alertTimerDone } from "@/feedback/alert";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";
import { setReducedMotion } from "@/test-utils/motionMocks";

jest.mock("@/feedback/alert", () => ({ alertTimerDone: jest.fn(() => Promise.resolve()) }));

const alertMock = alertTimerDone as jest.Mock;
const CHIP = "Zamanlayıcı çalışıyor, adıma dön";
const LATTE_1 = "Fincana çift shot (yaklaşık 36 g) espresso al.";
const LATTE_TIP = "Termometren yoksa sürahi elle tutulamayacak kadar ısınınca dur.";

// RN'nin jest taklidinde currentState bir jest.fn; ekran ön planda başlar.
function setAppState(state: string) {
  (AppState as unknown as { currentState: string }).currentState = state;
}

/** Ekranın AppState "change" dinleyicisini çağırır (telefonun ön plana dönüşü). */
async function emitAppState(state: string) {
  setAppState(state);
  const calls = (AppState.addEventListener as jest.Mock).mock.calls.filter(([type]) => type === "change");
  await act(async () => calls.forEach(([, handler]) => handler(state)));
}

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  setDeviceLanguage("tr");
  setAppState("active");
  alertMock.mockClear();
  (AppState.addEventListener as jest.Mock).mockClear();
});

afterEach(() => jest.useRealTimers());

const open = (url = "/kahve/latte/adim?yontem=makine") => renderRouter("./app", { initialUrl: url });
const next = () => fireEvent.press(screen.getByRole("button", { name: "İleri" }));

/** Detay'dan Adım Modu'na girer: yığın Detay → Adım Modu. */
async function openFromDetay(start = "/kahve/latte") {
  await renderRouter("./app", { initialUrl: start });
  if (start === "/") await fireEvent.press(screen.getByText("Latte"));
  await fireEvent.press(screen.getByRole("button", { name: "Yapmaya başla" }));
}

test("ilk sayfada Geri yok, İleri ile ilerlenir", async () => {
  await open();
  expect(screen.getByLabelText("Adım 1 / 3")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Geri" })).toBeNull();
  await next();
  expect(screen.getByLabelText("Adım 2 / 3")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Geri" }));
  expect(screen.getByLabelText("Adım 1 / 3")).toBeTruthy();
});

test("son sayfada İleri yerine Yaptım!", async () => {
  await open();
  await next();
  await next();
  expect(screen.getByLabelText("Adım 3 / 3")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Yaptım!" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "İleri" })).toBeNull();
});

test("Yaptım! kapanışı gösterir, Tarife dön Detay'a döner", async () => {
  await openFromDetay();
  await next();
  await next();
  await fireEvent.press(screen.getByRole("button", { name: "Yaptım!" }));
  expect(screen.getByText("Afiyet olsun")).toBeTruthy();
  expect(screen.getByTestId("adim-bitis")).toHaveTextContent(/Latte/);
  expect(screen.queryByLabelText("Adım 3 / 3")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Tarife dön" }));
  expect(screen).toHavePathname("/kahve/latte");
});

test("Tarife dön sonrası geri Keşfet'e gider", async () => {
  await openFromDetay("/");
  await next();
  await next();
  await fireEvent.press(screen.getByRole("button", { name: "Yaptım!" }));
  await fireEvent.press(screen.getByRole("button", { name: "Tarife dön" }));
  expect(screen).toHavePathname("/kahve/latte");
  await act(async () => router.back());
  await waitFor(() => expect(screen).toHavePathname("/"));
  expect(router.canGoBack()).toBe(false);
});

test("ipucu yalnızca ipucu olan adımda", async () => {
  await open();
  expect(screen.queryByText(LATTE_TIP)).toBeNull();
  await next();
  expect(screen.getByText(LATTE_TIP)).toBeTruthy();
  expect(screen.getByLabelText(`İpucu: ${LATTE_TIP}`)).toBeTruthy();
});

test("zamanlayıcı yalnızca timerSec olan adımda", async () => {
  await open();
  expect(screen.getByText("0:30")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Başlat" })).toBeTruthy();
  await next();
  expect(screen.queryByText("0:30")).toBeNull();
  expect(screen.queryByRole("button", { name: "Başlat" })).toBeNull();
});

test("başka adımda çalışan zamanlayıcı hapta görünür, dokununca o adıma döner", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await next();
  await advance(1000);
  const chip = screen.getByLabelText(CHIP);
  expect(chip).toHaveTextContent(/0:29/);
  await fireEvent.press(chip);
  expect(screen.getByLabelText("Adım 1 / 3")).toBeTruthy();
  expect(screen.queryByLabelText(CHIP)).toBeNull();
});

test("görünen sayfanın zamanlayıcısı hapta gösterilmez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await advance(1000);
  expect(screen.getByText("0:29")).toBeTruthy();
  expect(screen.queryByLabelText(CHIP)).toBeNull();
});

test("biten zamanlayıcının hapı 3 sn Bitti yazar, sonra kaybolur", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await next();
  await advance(31000);
  expect(screen.getByLabelText(CHIP)).toHaveTextContent(/Bitti/);
  await advance(3500);
  expect(screen.queryByLabelText(CHIP)).toBeNull();
});

test("görünen adımda biten sayaç 3 sn geçince diğer adımda tekrar görünmez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await advance(31000);
  await advance(4000);
  await next();
  expect(screen.queryByLabelText(CHIP)).toBeNull();
});

test("süre bitince uyarı tam bir kez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await advance(31000);
  expect(alertMock).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Bitti")).toBeTruthy();
  await next();
  await advance(5000);
  await fireEvent.press(screen.getByRole("button", { name: "Geri" }));
  await emitAppState("background");
  await emitAppState("active");
  await advance(5000);
  expect(alertMock).toHaveBeenCalledTimes(1);
});

test("arka planda dolan süre uyarısız Bitti", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await emitAppState("background");
  await advance(31000);
  await emitAppState("active");
  await advance(1000);
  expect(alertMock).not.toHaveBeenCalled();
  expect(screen.getByText("Bitti")).toBeTruthy();
});

test("arka planda dolan süre, dönüşte ilk tik önce gelse de uyarısız", async () => {
  // Telefonda JS saatleri arka planda durabilir: süre, ön plana dönüş anında dolmuş bulunur.
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await emitAppState("background");
  jest.setSystemTime(Date.now() + 31000);
  await emitAppState("active");
  await advance(250);
  expect(alertMock).not.toHaveBeenCalled();
  expect(screen.getByText("Bitti")).toBeTruthy();
});

test("Yaptım! bütün zamanlayıcıları kapatır, kapanışta uyarı gelmez", async () => {
  jest.useFakeTimers();
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await next();
  await next();
  await fireEvent.press(screen.getByRole("button", { name: "Yaptım!" }));
  await advance(31000);
  expect(alertMock).not.toHaveBeenCalled();
  expect(screen.queryByLabelText(CHIP)).toBeNull();
  expect(screen.getByText("Afiyet olsun")).toBeTruthy();
});

test("timer adımında halka zamanlayıcıyı izler", async () => {
  jest.useFakeTimers();
  setReducedMotion(true);
  await open("/kahve/french-press/adim?yontem=press");
  for (let i = 0; i < 3; i++) await next();
  expect(screen.getByLabelText("Adım 4 / 5")).toBeTruthy();
  const ring = () => {
    const calls = (Path as unknown as jest.Mock).mock.calls.filter(
      ([p]) => typeof p.path === "string" && p.path.includes(" A"),
    );
    return calls[calls.length - 1][0].end.value as number;
  };
  expect(ring()).toBe(0);
  await fireEvent.press(screen.getByRole("button", { name: "Başlat" }));
  await advance(120000);
  expect(ring()).toBeCloseTo(0.5, 2);
});

test("yontem yoksa ilk yöntem", async () => {
  await open("/kahve/latte/adim");
  expect(screen.getByText(LATTE_1)).toBeTruthy();
  expect(screen.getByLabelText("Adım 1 / 3")).toBeTruthy();
});

test.each(["/kahve/latte/adim?yontem=xyz", "/kahve/yok/adim"])("%s: Kahve bulunamadı", async (url) => {
  await open(url);
  expect(screen.getByText("Kahve bulunamadı")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Geri dön" })).toBeTruthy();
});

test("Kahve bulunamadı: Geri dön butonu 48 yüksekliğinde", async () => {
  await open("/kahve/latte/adim?yontem=xyz");
  expect(StyleSheet.flatten(screen.getByRole("button", { name: "Geri dön" }).props.style)).toMatchObject({
    minHeight: 48,
  });
});

test("Kapat Detay'a döner", async () => {
  await openFromDetay();
  expect(screen).toHavePathname("/kahve/latte/adim");
  await fireEvent.press(screen.getByRole("button", { name: "Kapat" }));
  expect(screen).toHavePathname("/kahve/latte");
});

test("ekran açık tutulur", async () => {
  (useKeepAwake as jest.Mock).mockClear();
  await open();
  expect(useKeepAwake).toHaveBeenCalled();
});

test("animasyonlar azaltılınca sahne statik", async () => {
  setReducedMotion(true);
  await open();
  expect(screen.getByTestId("scene-static")).toBeTruthy();
  expect(screen.queryByTestId("scene")).toBeNull();
});

test("İngilizce metinler", async () => {
  setDeviceLanguage("en");
  await open();
  expect(screen.getByLabelText("Step 1 of 3")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "Next" }));
  await fireEvent.press(screen.getByRole("button", { name: "I made it!" }));
  expect(screen.getByText("Enjoy")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Back to recipe" })).toBeTruthy();
});
