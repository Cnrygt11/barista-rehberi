# Adım sayısıyla XP — zorluk kaldırılır (kısa tasarım)

Tarih: 2026-11-13. Yayın öncesi üç ayrı işin birincisi (sıra: **adım/XP** → favoriler → Barista Yolu). Her iş ayrı dal, ayrı plan, ayrı inceleme.

## Niyet

Kullanıcı "Kolay / Orta / Zor" zorluk seviyesini istemiyor. Bir kahvenin ne kadar emek istediğini, Adım Modu'nda "Yaptım!"a ulaşmak için kaydırılan sayfa sayısı anlatır. Ekranda "N adımlı" yazar, XP de bu sayıdan gelir: **XP = yapılan yöntemin adım sayısı × adım XP'si**.

## Hedefler

- `Recipe.difficulty` veriden, doğrulamadan, metinlerden ve ekranlardan tamamen kalkar.
- Kartta (Keşfet, şeritler) "N adımlı" yazar: tek sayı, aralık yok (kullanıcı kararı, 2026-11-14). Kartta yöntem seçilmediği için sayı, Detay'ın açılışta seçtiği yöntemden (`bestMethod`: mutfağa en uygun yöntem) gelir; kart ve Detay hep aynı sayıyı gösterir.
- Detay ekranında "zorluk" istatistiğinin yerine seçili yöntemin adım sayısı ("5 / adım").
- Yol duraklarındaki zorluk satırının yerine "N adımlı" (kartla aynı yöntem) (Yol işinde yerini beceri adı alacak).
- XP adım sayısından hesaplanır; adım sayısı "Yaptım!" anında kayda dondurulur.

## Hedef dışı

- Yol'un yeniden tasarımı, favoriler (sonraki işler).
- Level eşikleri ve unvanlar değişmez.

## Kararlar

- **Adım = `method.steps.length`** (Adım Modu sayfa sayısı; kapanış ekranı sayılmaz). Örnek: Espresso 3, Latte makine 5 / moka 7, Türk kahvesi 7, Mocha moka 9.
- **XP formülü** (Claude'un kalibrasyonu): ilk yapış **adım × 10**, tekrar yapış **adım × 3** (bugünkü gibi en çok 5 tekrar), Yol bonusu ×1,5 aynı kalır.
  Gerekçe: 29 tarifin ilk yapışları bugün toplam 1590 XP; ilk yöntemlerin toplamı 152 adım × 10 = 1520 XP. Level hızı neredeyse aynı kalır. Bugünkü tekrar/ilk oranı (1/3) korunur.
- **Sonuç (kabul edildi):** Aynı tarifin Moka yöntemi, makine yönteminden daha çok XP verir; çünkü daha çok adım, daha çok emek.
- **Dondurma:** `Completion.steps` (sayı) "Yaptım!" anında yazılır, `replay` onu okur. Tarif sonradan düzeltilse de eski XP değişmez (Yol bonusu ve rozetlerle aynı ilke, `asama-4-kararlar.md`). `user-state` sürümü artar.
- **Eski kayıtlar** (`steps` alanı yok — yalnızca test verisi): o anki katalogdaki yöntemin adım sayısıyla hesaplanır; yöntem yoksa tarifin ilk yöntemi; tarif yoksa XP 0 (bugünkü kural).
- Metinler `tr` + `en`; tekil/çoğul İngilizce ("1 step" / "5 steps") ve aralık biçimi string'lerde.

## Yaklaşımlar

1. **Zorluk içeride kalır, yalnızca ekrandan kalkar** — kullanıcı istemedi.
2. **Adım sayısı her seferinde katalogdan hesaplanır, kayda yazılmaz** — tarif düzeltilince geçmiş XP değişir; reddedildi.
3. **Adım sayısı kayda dondurulur (seçilen).**

## Uygulayıcıya kalan

Dosya bazında değişiklik listesi, string anahtar adları, `user-state` göç testi ayrıntıları, test kataloğu fixture'ının güncellenmesi.
