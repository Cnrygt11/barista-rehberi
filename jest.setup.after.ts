// Testler arasında dil ve tema durumu sızmasın (package.json -> jest.setupFilesAfterEnv).
import { resetI18nMocks } from "./src/test-utils/i18nMocks";
import { resetThemeMocks } from "./src/test-utils/themeMocks";

beforeEach(() => {
  resetI18nMocks();
  resetThemeMocks();
});
