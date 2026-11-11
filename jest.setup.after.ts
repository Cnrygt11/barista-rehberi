// Testler arasında dil, tema, hareket ve kullanıcı durumu sızmasın (package.json -> jest.setupFilesAfterEnv).
import { hydrateUserStore } from "./src/store/userStore";
import { resetI18nMocks } from "./src/test-utils/i18nMocks";
import { resetMotionMocks } from "./src/test-utils/motionMocks";
import { resetThemeMocks } from "./src/test-utils/themeMocks";

beforeEach(() => {
  resetI18nMocks();
  resetThemeMocks();
  resetMotionMocks();
  // kv-store boşaldı: depo boş durumla başlar.
  hydrateUserStore();
});
