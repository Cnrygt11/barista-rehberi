// Aşama sonu incelemesi 9: sözlükte olmayan öğe kayıtta kalır ama ekranlar onu görmez.
// Kural tek yerde: görünen envanter ve görünen alışveriş listesi seçicileri.
import { visibleIds, visibleItems } from "../visible";

test("görünen envanter sözlükte olmayan id'yi içermez", () => {
  expect(visibleIds(["sut", "kaldirilmis-oge", "buz"])).toEqual(["sut", "buz"]);
});

test("görünen liste sözlükte olmayan öğeyi içermez", () => {
  const items = [
    { itemId: "kaldirilmis-oge", checked: true },
    { itemId: "sut", checked: false },
  ];
  expect(visibleItems(items)).toEqual([{ itemId: "sut", checked: false }]);
});

// Seçiciler depodan okunurken her çağrıda yeni dizi dönerse bileşen sonsuz yeniden çizilir.
test("aynı girdi için aynı dizi döner", () => {
  const ids = ["sut", "kaldirilmis-oge"];
  expect(visibleIds(ids)).toBe(visibleIds(ids));
  const items = [{ itemId: "sut", checked: false }];
  expect(visibleItems(items)).toBe(visibleItems(items));
});
