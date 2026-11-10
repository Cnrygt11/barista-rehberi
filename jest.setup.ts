// Ortak jest kurulumu (package.json -> jest.setupFiles).
// kv-store ve expo-localization sahte modülleri; durum src/test-utils/i18nMocks.ts içinde.
jest.mock("expo-sqlite/kv-store", () => {
  const { kvStoreMock } = require("./src/test-utils/i18nMocks");
  return { __esModule: true, default: kvStoreMock, ...kvStoreMock };
});

jest.mock("expo-localization", () =>
  require("./src/test-utils/i18nMocks").localizationMock,
);
