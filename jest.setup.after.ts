// Testler arasında dil, tema ve hareket durumu sızmasın (package.json -> jest.setupFilesAfterEnv).
import { resetI18nMocks } from "./src/test-utils/i18nMocks";
import { resetMotionMocks } from "./src/test-utils/motionMocks";
import { resetThemeMocks } from "./src/test-utils/themeMocks";

beforeEach(() => {
  resetI18nMocks();
  resetThemeMocks();
  resetMotionMocks();
});
