// Testler arasında dil durumu sızmasın (package.json -> jest.setupFilesAfterEnv).
import { resetI18nMocks } from "./src/test-utils/i18nMocks";

beforeEach(resetI18nMocks);
