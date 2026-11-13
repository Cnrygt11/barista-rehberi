// Aşama sonu incelemesi 8: dil ve tema geçişinde yalnızca görünen sekmenin çizilmesi,
// sekmelerin değişen bağlamlara dondurulabilir bağlam (createFreezableContext) üzerinden
// bağlanmasına dayanır. Düz createContext ile eklenen yeni bir uygulama geneli bağlam, değeri
// değişince görünmeyen bütün sekmeleri yeniden çizdirir (React 19 iç içe sağlayıcıda durmaz;
// Expo Router'ın freezeOnBlur'u bu sürümde etkisiz). Kural burada zorlanır.
const fs = jest.requireActual<{
  readdirSync(p: string, o: { withFileTypes: true }): { name: string; isDirectory(): boolean }[];
  readFileSync(p: string, enc: string): string;
}>("fs");

/** Gerekçeli istisnalar: dosya → neden. */
const ALLOWED: Record<string, string> = {
  "src/ui/freezable.ts": "dondurulabilir bağlamın kendisi",
  "src/ui/FreezeWhenBlurred.tsx": "sekmeye özel, sabit bağlam nesneleri",
  "src/animation/SceneFonts.tsx": "yalnızca Adım Modu'nda (sekme dışı); değeri yazı tipleri yüklenince sabit",
};

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "__tests__" || entry.name === "test-utils" ? [] : sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

test("yeni bağlam createFreezableContext ile kurulur (düz createContext yalnızca gerekçeli istisnalarda)", () => {
  const offenders = [...sourceFiles("app"), ...sourceFiles("src")].filter(
    (file) => !(file in ALLOWED) && /\bcreateContext\s*[<(]/.test(fs.readFileSync(file, "utf8")),
  );
  expect(offenders).toEqual([]);
});
