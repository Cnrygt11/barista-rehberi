// "En sık yaptıkların" sınırı gerçek katalogla denetlenir: test kataloğunda yalnızca 3 tarif var.
jest.unmock("../../content/recipes");

import { RECIPES } from "../../content/recipes";
import type { Completion } from "../userState";

test("varsayılan sınır 5: en çok yapılan 5 kahve", () => {
  // Depo (jest.setup.after) favorites'i taklit katalogla önceden yükler: gerçek katalogla yeniden yüklenir.
  let mostMade!: typeof import("../favorites").mostMade;
  jest.isolateModules(() => {
    mostMade = require("../favorites").mostMade;
  });
  // i. tarif i + 1 kez yapılır: en sık yapılanlar son 5 tarif, çoktan aza.
  const ids = RECIPES.slice(0, 8).map((r) => r.id);
  const completions: Completion[] = ids.flatMap((recipeId, i) =>
    Array.from({ length: i + 1 }, (_, k) => ({ id: `${recipeId}-${k}`, recipeId, methodId: "x", at: i * 100 + k })),
  );
  expect(mostMade(completions)).toEqual(
    ids
      .slice(3)
      .reverse()
      .map((recipeId) => ({ recipeId, count: ids.indexOf(recipeId) + 1 })),
  );
});
