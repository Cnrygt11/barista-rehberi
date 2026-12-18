// Yapılabilirlik, gerçek katalogla (test kataloğu taklidi kapatılır).
jest.unmock("../../content/recipes");

import { getRecipe } from "../../content/recipes";
import { isMakeable, missingFor, oneMissing } from "../availability";

const inv = (ids: string[]) => ({ ids, updatedAt: 0 });

test("elinde yalnızca öğütülmüş kahve olan kullanıcı Espresso ve French Press'i yapabilir", () => {
  // Çekirdek ve değirmen yok; su ısıtıcısı French Press'in zorunlu ekipmanı.
  const groundOnly = inv(["filtre-kahve", "espresso-makinesi", "french-press", "su-isiticisi"]);
  expect(isMakeable(getRecipe("espresso")!, groundOnly)).toBe(true);
  expect(isMakeable(getRecipe("french-press")!, groundOnly)).toBe(true);
});

// D1: tarifler öğütülmüş kahve ister; çekirdeği olup değirmeni olmayan kullanıcıda asıl eksik değirmendir.
describe("çekirdeği var, değirmeni yok", () => {
  const beans = inv(["kahve-cekirdegi", "espresso-makinesi", "moka-pot", "sut", "sut-kopurtucu"]);

  test("eksik öğe kahve değirmeni olarak raporlanır", () => {
    const espresso = getRecipe("espresso")!;
    expect(missingFor(espresso.methods[0], beans)).toEqual(["kahve-degirmeni"]);
    expect(oneMissing(espresso, beans)).toEqual({ methodId: "makine", itemId: "kahve-degirmeni" });
    expect(oneMissing(getRecipe("latte")!, beans)).toEqual({ methodId: "makine", aromaId: "sade", itemId: "kahve-degirmeni" });
  });

  test("çekirdek yoksa eksik öğütülmüş kahvedir", () => {
    const noBeans = inv(["espresso-makinesi"]);
    expect(missingFor(getRecipe("espresso")!.methods[0], noBeans)).toEqual(["filtre-kahve"]);
  });

  test("değirmen de varsa eksik yok", () => {
    expect(isMakeable(getRecipe("espresso")!, inv([...beans.ids, "kahve-degirmeni"]))).toBe(true);
  });
});

test("süt köpürtücüsü olmayan Moka kullanıcısı sütlü kahveleri yapabilir", () => {
  const mokaOnly = inv(["moka-pot", "filtre-kahve", "sut"]);
  expect(isMakeable(getRecipe("latte")!, mokaOnly)).toBe(true);
  expect(isMakeable(getRecipe("cappuccino")!, mokaOnly)).toBe(true);
});
