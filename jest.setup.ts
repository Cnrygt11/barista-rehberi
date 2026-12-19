// Ortak jest kurulumu (package.json -> jest.setupFiles).
// kv-store, expo-localization ve tema sahte modülleri; durum src/test-utils/i18nMocks.ts ve themeMocks.ts içinde.
jest.mock("expo-sqlite/kv-store", () => {
  const { kvStoreMock } = require("./src/test-utils/i18nMocks");
  return { __esModule: true, default: kvStoreMock, ...kvStoreMock };
});

jest.mock("expo-localization", () =>
  require("./src/test-utils/i18nMocks").localizationMock,
);

// Sistem teması: abone olunabilir sahte depo (src/test-utils/themeMocks.ts).
jest.mock("./src/theme/systemScheme", () =>
  require("./src/test-utils/themeMocks").systemSchemeMock,
);

// Dondurulmuş 3 tariflik test kataloğu (src/test-utils/catalogFixture.ts).
// Gerçek kataloğu denetleyen dosyalar başlarında jest.unmock ile bunu kapatır.
jest.mock("./src/content/recipes", () => {
  const { FIXTURE_RECIPES } = require("./src/test-utils/catalogFixture");
  return {
    RECIPES: FIXTURE_RECIPES,
    getRecipe: (id: string) => FIXTURE_RECIPES.find((r: { id: string }) => r.id === id),
  };
});

jest.mock("./src/content/path", () => {
  const { FIXTURE_PATHS } = require("./src/test-utils/catalogFixture");
  return { PATHS: FIXTURE_PATHS };
});

// Yazı tipi yüklemesi jest'te hemen tamamlanır.
// useFonts jest.fn: yükleme hatası yolu için testte mockReturnValueOnce kullanılabilir.
jest.mock("expo-font", () => ({
  useFonts: jest.fn(() => [true, null]),
  isLoaded: () => true,
}));

jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: () => Promise.resolve(),
  hideAsync: () => Promise.resolve(),
}));

// Skia jest'te çizmez: Canvas düz View, çizim bileşenleri boş.
// Canvas her örneğin kaç kez çizildiğini `renders` prop'unda taşır (testID "skia-canvas").
jest.mock("@shopify/react-native-skia", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Null = () => null;
  function Canvas(props: object) {
    const renders = React.useRef(0);
    renders.current += 1;
    return React.createElement(View, { ...props, testID: "skia-canvas", renders: renders.current });
  }
  return {
    Canvas,
    // Group çocuklarını çizer: alt bileşenlerin türetilmiş değerleri testte de koşar
    Group: ({ children }: { children?: unknown }) => children ?? null,
    Path: jest.fn(Null), // çağrıları testte okunur (ör. akış kaynağı)
    Rect: ({ children }: { children?: unknown }) => children ?? null,
    RoundedRect: Null,
    Circle: Null,
    Line: Null,
    Text: Null,
    LinearGradient: Null,
    vec: (x = 0, y = x) => ({ x, y }),
    Picture: Null,
    PaintStyle: {}, StrokeCap: {}, StrokeJoin: {}, ClipOp: { Intersect: 1 }, TileMode: {},
    Skia: {
      Path: { MakeFromSVGString: (svg: string) => ({ svg }) },
      Shader: { MakeLinearGradient: () => ({}), MakeRadialGradient: () => ({}) },
      Color: () => [0,0,0,1],
      XYWHRect: (x: number, y: number, width: number, height: number) => ({ x, y, width, height }),
      RRectXY: (rect: object) => rect,
      Paint: () => new Proxy({}, { get: () => Null }),
      PictureRecorder: () => {
        let calls = 0;
        const canvas = new Proxy({}, { get: (_, key) => (...args: unknown[]) => {
          if (args.includes(undefined)) throw Error("Missing drawing resource " + String(key));
          if (String(key).startsWith("draw")) calls++;
        } });
        return { beginRecording: () => canvas, finishRecordingAsPicture: () => ({ calls }) };
      },
    },
    useFont: jest.fn(() => null), // çağrı sayısı testte okunur (SceneFonts.test)
    matchFont: () => ({ getTextWidth: () => 0, getSize: () => 12 }),
  };
});

// Animasyonları azaltma ayarı: abone olunabilir sahte depo (src/test-utils/motionMocks.ts).
jest.mock("./src/animation/reducedMotion", () =>
  require("./src/test-utils/motionMocks").reducedMotionMock,
);

// Titreşim ve ses: gerçek donanım yok, çağrılar jest.fn.
jest.mock("expo-haptics", () => ({
  NotificationFeedbackType: { Success: "success", Warning: "warning", Error: "error" },
  ImpactFeedbackStyle: { Light: "light", Medium: "medium", Heavy: "heavy" },
  notificationAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock("expo-audio", () => ({
  createAudioPlayer: jest.fn(() => ({ play: jest.fn(), remove: jest.fn() })),
}));

// Sayfalayıcı: yalnızca seçili sayfayı çizen düz View. ref.setPage(i), gerçek
// bileşendeki gibi onPageSelected({ nativeEvent: { position: i } }) tetikler.
jest.mock("react-native-pager-view", () => {
  const React = require("react");
  const { View } = require("react-native");
  type MockPagerProps = {
    initialPage?: number;
    onPageSelected?: (e: { nativeEvent: { position: number } }) => void;
    children?: unknown;
  };
  const PagerView = React.forwardRef(
    ({ initialPage = 0, onPageSelected, children, ...rest }: MockPagerProps, ref: unknown) => {
      const [page, setPageState] = React.useState(initialPage);
      const onSelected = React.useRef(onPageSelected);
      onSelected.current = onPageSelected;
      React.useImperativeHandle(ref, () => {
        const setPage = (i: number) => {
          setPageState(i);
          onSelected.current?.({ nativeEvent: { position: i } });
        };
        return { setPage, setPageWithoutAnimation: setPage, setScrollEnabled: () => {} };
      });
      return React.createElement(View, rest, React.Children.toArray(children)[page]);
    },
  );
  return { __esModule: true, default: PagerView };
});

// Kök görünüm zemini: çağrısı testte okunur.
jest.mock("expo-system-ui", () => ({
  setBackgroundColorAsync: jest.fn(() => Promise.resolve()),
}));

// Ekranı açık tutma: çağrısı testte okunur.
jest.mock("expo-keep-awake", () => ({ useKeepAwake: jest.fn() }));

// Tamamlanma kimlikleri: sıralı sahte UUID'ler.
jest.mock("expo-crypto", () => {
  let n = 0;
  return { randomUUID: jest.fn(() => `uuid-${++n}`) };
});
