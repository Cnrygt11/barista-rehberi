import { earnedBadges } from "../badges";
import { gains } from "../gains";
import { pathOf } from "../path";
import * as progression from "../progression";
import { replay } from "../progression";
import { methodSteps } from "../steps";
import { progressOf, stampCompletion } from "../progress";
import type { Completion } from "../userState";
import { getRecipe } from "../../content/recipes";
import { played, playOne } from "../../test-utils/played";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });
const earned = (completions: Completion[]) =>
  earnedBadges(completions).filter((s) => s.earnedAt !== null).map((s) => s.badge.id);

describe("stampCompletion (kayıt anında dondurulan kazanımlar)", () => {
  test("Yol'da sıradaki kahvenin ilk yapışı bonus alır, yeni rozetler kayda yazılır", () => {
    expect(stampCompletion([], c("french-press", 1), [])).toEqual({
      ...c("french-press", 1),
      bonus: true,
      badges: ["ilk-fincan", "demleme-kasifi", "bolum-demleme"],
    });
  });

  test("sıradaki olmayan kahvede bonus alanı yok", () => {
    const stamped = stampCompletion([], c("latte", 1), []);
    expect(stamped.bonus).toBeUndefined();
    expect(stamped.badges).toEqual(["ilk-fincan", "sutlu-severler"]);
  });

  test("yeni rozet yoksa rozet alanı yok", () => {
    const before = [stampCompletion([], c("latte", 1), [])];
    expect(stampCompletion(before, c("latte", 2), [])).toEqual(c("latte", 2));
  });

  test("katalogda olmayan kahve damga almaz", () => {
    expect(stampCompletion([], c("yok", 1), [])).toEqual(c("yok", 1));
  });
});

describe("replay damgayı okur", () => {
  test("bonus Yol'dan değil kayıttan gelir", () => {
    expect(replay([{ ...c("latte", 1), bonus: true }]).entries).toEqual([{ id: "latte-1", xp: 45, bonus: true }]);
    expect(replay([c("french-press", 1)]).entries).toEqual([{ id: "french-press-1", xp: 50, bonus: false }]);
  });

  // F3: saat geri alınıp aynı kahve yeniden yapılınca yeni kayıt zamanca öne geçer; bonus
  // damgalı kayıtla kalır, toplam XP düşmez.
  test("bonus damgalı kayıtla gider: önüne daha erken bir kayıt girse de kaybolmaz", () => {
    const first = played([c("french-press", 2000)]);
    expect(replay(first).totalXp).toBe(75);
    const after = playOne(first, c("french-press", 1000));
    const r = replay(after);
    expect(r.totalXp).toBe(50 + 15 + 25);
    expect(r.entries.find((e) => e.id === "french-press-2000")).toEqual({ id: "french-press-2000", xp: 40, bonus: true });
    expect(gains(first, after).xp).toBe(15);
  });

  test("bonus yalnızca tarifin ilk yapışında geçerli (iki cihazdan gelen çift damga)", () => {
    const r = replay([{ ...c("latte", 1), bonus: true }, { ...c("latte", 2), bonus: true }]);
    expect(r.entries.map((e) => e.xp)).toEqual([45, 9]);
  });
});

describe("earnedBadges dondurulmuş rozetleri de sayar", () => {
  test("canlı kural sağlanmasa da kayıttaki rozet kazanılmış sayılır, zamanı kaydın at'i", () => {
    const statuses = earnedBadges([{ ...c("latte", 7), badges: ["koleksiyoncu"] }]);
    expect(statuses.find((s) => s.badge.id === "koleksiyoncu")!.earnedAt).toBe(7);
  });

  test("hem canlı hem dondurulmuşsa en erken zaman", () => {
    const statuses = earnedBadges([c("latte", 3), { ...c("espresso", 9), badges: ["ilk-fincan"] }]);
    expect(statuses.find((s) => s.badge.id === "ilk-fincan")!.earnedAt).toBe(3);
  });

  test("tanınmayan rozet id'si yok sayılır", () => {
    expect(earned([{ ...c("latte", 1), badges: ["kaldirilmis-rozet"] }])).not.toContain("kaldirilmis-rozet");
  });
});

describe("progressOf: aynı kayıt dizisi için tek hesap", () => {
  afterEach(() => jest.restoreAllMocks());

  test("aynı dizi aynı nesneyi döner ve replay bir kez koşar", () => {
    const spy = jest.spyOn(progression, "replay");
    const completions = [c("latte", 1)];
    const first = progressOf(completions);
    expect(progressOf(completions)).toBe(first);
    expect(progressOf(completions)).toBe(first);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  test("gains önceki ve sonraki durumu ortak hesaptan alır", () => {
    const before = [stampCompletion([], c("latte", 1), [])];
    const after = [...before, stampCompletion(before, c("espresso", 2), [])];
    progressOf(before);
    progressOf(after);
    const spy = jest.spyOn(progression, "replay");
    gains(before, after);
    expect(spy).not.toHaveBeenCalled();
  });
});

// B2: Aşama 4'teki replay (Yol bonusunu her kayıt için baştan hesaplayan, O(n²)) ile yeni
// replay (kayıt anında damgalanan bonus) aynı sırayla yapılan kayıtlarda aynı sonucu verir.
describe("eşdeğerlik: eski replay ile damgalı replay", () => {
  function oldReplay(completions: readonly Completion[]) {
    const counts: Record<string, number> = {};
    const seen: Completion[] = [];
    const entries: { id: string; xp: number; bonus: boolean }[] = [];
    let totalXp = 0;
    for (const completion of progression.byTime(completions)) {
      const recipe = getRecipe(completion.recipeId);
      const count = counts[completion.recipeId] ?? 0;
      let xp = 0;
      let bonus = false;
      if (recipe) {
        if (count === 0) {
          xp = methodSteps(recipe, completion.methodId) * 10;
          bonus = pathOf([...seen], []).next === recipe.id;
          if (bonus) xp *= 1.5;
        } else if (count <= 5) {
          xp = methodSteps(recipe, completion.methodId) * 3;
        }
      }
      counts[completion.recipeId] = count + 1;
      seen.push(completion);
      entries.push({ id: completion.id, xp, bonus });
      totalXp += xp;
    }
    return { totalXp, entries, counts };
  }

  // Tekrarlanabilir sözde rastgele (LCG).
  function random(seed: number) {
    let s = seed;
    return () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  }

  test("200 rastgele dizide aynı XP, kayıt başına XP ve sayımlar", () => {
    const ids = ["french-press", "espresso", "latte", "yok"];
    for (let seed = 1; seed <= 200; seed++) {
      const next = random(seed);
      const n = Math.floor(next() * 25);
      const drafts = Array.from({ length: n }, (_, i) => ({
        id: `k${i}`,
        recipeId: ids[Math.floor(next() * ids.length)],
        methodId: "x",
        at: Math.floor(next() * 10), // eşit at'ler: id sırası
      }));
      const stamped = played(drafts);
      expect(replay(stamped)).toEqual(oldReplay(drafts));
    }
  });
});

// Favoriler: en sık yapılanlar kayıt dizisi başına bir kez hesaplanır (Keşfet ortak sonucu okur).
test("progressOf en sık yapılan 5 kahveyi taşır", () => {
  const list = [c("latte", 1), c("latte", 2), c("espresso", 3)];
  expect(progressOf(list).mostMade).toEqual([
    { recipeId: "latte", count: 2 },
    { recipeId: "espresso", count: 1 },
  ]);
});

// Barista Yolu: atlanan durak sıradaki olamaz; bonus bir sonrakine kayar.
describe("stampCompletion atlamaları görür", () => {
  test("sıradaki atlanınca sonraki durağın ilk yapışı bonus alır", () =>
    expect(stampCompletion([], c("espresso", 1), ["french-press"]).bonus).toBe(true));

  test("atlanmış durak sonradan yapılınca bonus almaz", () =>
    expect(stampCompletion([], c("french-press", 1), ["french-press"]).bonus).toBeUndefined());
});
