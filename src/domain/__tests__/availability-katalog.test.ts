// Yapılabilirlik, gerçek katalogla (test kataloğu taklidi kapatılır).
jest.unmock("../../content/recipes");

import { getRecipe } from "../../content/recipes";
import { isMakeable } from "../availability";

const inv = (ids: string[]) => ({ ids, updatedAt: 0 });

test("elinde yalnızca öğütülmüş kahve olan kullanıcı Espresso ve French Press'i yapabilir", () => {
  // Çekirdek ve değirmen yok; su ısıtıcısı French Press'in zorunlu ekipmanı.
  const groundOnly = inv(["filtre-kahve", "espresso-makinesi", "french-press", "su-isiticisi"]);
  expect(isMakeable(getRecipe("espresso")!, groundOnly)).toBe(true);
  expect(isMakeable(getRecipe("french-press")!, groundOnly)).toBe(true);
});
