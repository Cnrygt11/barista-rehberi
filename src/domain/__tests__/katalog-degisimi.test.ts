// A1/A2: katalog ve Barista Yolu yayından sonra büyüdüğünde kullanıcı kazandığı XP'yi ve rozetleri
// kaybetmez (asama-4-kararlar). Kullanıcı eski katalogda (3 tarif, Aşama 4 Yol'u) kahve yapar,
// kayıt kv-store'a yazılır; uygulama gerçek katalogla yeniden açılır.
import { FIXTURE_PATH, FIXTURE_RECIPES } from "../../test-utils/catalogFixture";

type App = {
  complete(recipeId: string, methodId: string): void;
  totalXp(): number;
  earned(): string[];
  kv: { getItemSync(k: string): string | null; setItemSync(k: string, v: string): void };
};

/** Uygulamayı verilen katalogla, verilen kayıtlı veriyle "açar" (taze modül kaydı). */
function openApp(catalog: "eski" | "yeni", stored: string | null): App {
  let app!: App;
  jest.isolateModules(() => {
    if (catalog === "eski") {
      jest.doMock("../../content/recipes", () => ({
        RECIPES: FIXTURE_RECIPES,
        getRecipe: (id: string) => FIXTURE_RECIPES.find((r) => r.id === id),
      }));
      jest.doMock("../../content/path", () => ({ BARISTA_PATH: FIXTURE_PATH }));
    } else {
      jest.doMock("../../content/recipes", () => jest.requireActual("../../content/recipes"));
      jest.doMock("../../content/path", () => jest.requireActual("../../content/path"));
    }
    const kv = require("expo-sqlite/kv-store").default;
    if (stored !== null) kv.setItemSync("user-state", stored);
    const { useUserStore } = require("../../store/userStore");
    const { replay } = require("../progression");
    const { earnedBadges } = require("../badges");
    const completions = () => useUserStore.getState().completions;
    app = {
      complete: (r, m) => useUserStore.getState().complete(r, m),
      totalXp: () => replay(completions()).totalXp,
      earned: () =>
        earnedBadges(completions())
          .filter((s: { earnedAt: number | null }) => s.earnedAt !== null)
          .map((s: { badge: { id: string } }) => s.badge.id),
      kv,
    };
  });
  return app;
}

let now = 1_000;
beforeEach(() => {
  jest.spyOn(Date, "now").mockImplementation(() => (now += 1_000));
});
afterEach(() => jest.restoreAllMocks());

function playOldPath(): { stored: string; xp: number; earned: string[] } {
  const old = openApp("eski", null);
  old.complete("french-press", "press");
  old.complete("espresso", "makine");
  old.complete("latte", "makine");
  return { stored: old.kv.getItemSync("user-state")!, xp: old.totalXp(), earned: old.earned() };
}

test("A1: Yol'a yeni kahve girince önceden kazanılan Yol bonusu korunur", () => {
  const before = playOldPath();
  expect(before.xp).toBe(75 + 45 + 45); // üçü de sırasıyla Yol'daki sıradaki kahveydi

  const after = openApp("yeni", before.stored);
  expect(after.totalXp()).toBe(before.xp);
});

test("A2: katalog büyüyünce kazanılmış rozetler kilitlenmez", () => {
  const before = playOldPath();
  expect(before.earned).toEqual(
    expect.arrayContaining(["ilk-fincan", "koleksiyoncu", "demleme-kasifi", "sutlu-severler", "yolun-yarisi", "yol-tamam"]),
  );

  const after = openApp("yeni", before.stored);
  expect(after.earned()).toEqual(expect.arrayContaining(before.earned));
});
