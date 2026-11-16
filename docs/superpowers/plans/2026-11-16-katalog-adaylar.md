# Katalog genişlemesi — 1. aşama: aday listesi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kullanıcının onaylayacağı, eklenecek içeceklerin, aromaların, yeni sahnelerin, yeni malzemelerin ve yeni rozetlerin aday listesi.

**Architecture:** Kod yok. Menülerden ham aday toplanır, spec kurallarıyla elenir, her aday kaba yöntemiyle (en az bir güvenilir kaynakla) tanımlanır, liste bir belgeye ve TR/EN onay sayfasına yazılır. Kesin ölçüler bu aşamada değil, içerik aşamasında `tarif-kaynaklari.md`'ye yazılır.

**Tech Stack:** Web araştırması (WebSearch, web-fetch), Markdown, Artifact sayfası.

**Spec:** `docs/superpowers/specs/2026-11-16-katalog-genisleme-design.md` (§4 aşama 1, §5–§9)

## Global Constraints

- Kapsam: kahveler + kahve bar klasikleri (sıcak çikolata, chai, matcha, milkshake, frappé çeşitleri) + ferahlatıcılar (limonata, smoothie, frozen, buzlu çaylar). Dışarıda: bitki çayları, Türk çayı, sahlep, alkollü içecekler, latte art.
- Kural: yapım şekli farklıysa yeni tarif; yalnızca tat ekleniyorsa (şurup, sos, meyve aroması) aroma.
- Evde yapılabilir olmalı (Expo Go uygulamasının kullanıcısı ev mutfağında). Kafeye özgü hazır baz, özel makine gerektiren aday elenir ya da ev yöntemiyle önerilir.
- Kafe menüleri yalnızca aday kaynağıdır, ölçü kaynağı değildir. Yöntem iddiaları için güvenilir kaynak (üretici, SCA, bilinen barista/yemek kaynakları) gösterilir.
- Mevcut 29 tarif (`src/content/recipes/`) yeniden önerilmez; Vanilla Latte Latte'nin aromasına dönüşür.
- Kullanıcıya giden her ad TR + EN.
- Kategori kuralı: içinde kahve varsa "kahve", yoksa "diğer".

## Review Focus

1. Bir aday mevcut bir tarifin aroması mı, yeni tarif mi: sınırda olanlar (White Mocha, Caramel Macchiato'ya benzeyenler, Iced Shaken Espresso) gerekçesiyle yazılır.
2. Bir aroma tarifin her yönteminde geçerli olmalı (spec §6); geçerli olmayan aroma ya tarif değişikliğine ya da elenmeye gider.
3. Ev mutfağında bulunması zor malzeme (ube, mascarpone kreması, özel şuruplar): Türkiye'de bulunabilirliği not edilir.
4. Gereken yeni sahneler mevcut sahneyle (`ANIMATION_TYPES`, `src/animation/types.ts`) çözülebiliyorsa yeni sahne önerilmez.
5. Tezgâh Yolu bölümü önerilen her durak bir beceri öğretmeli; beceri öğretmeyen içecek yalnızca Keşfet'te kalır.

---

### Task 1: Ham aday toplama

**Files:**
- Create: `C:\Users\acer\AppData\Local\Temp\claude\8854188ef430830f\5c881148-263b-49ad-925d-bf9b705f166f\scratchpad\adaylar-ham.md` (çalışma notu, commit'lenmez)

- [ ] **Step 1:** Menüleri oku: Noto (`https://notodrinksnbites.com/menu`, okundu), Starbucks Türkiye, en az üç Türk zinciri (ör. Kahve Dünyası, Espressolab, Gloria Jean's ya da Caribou) ve bir uluslararası (Costa ya da Starbucks US). Her içeceğin adı, menüdeki açıklaması, sıcak/soğuk.
- [ ] **Step 2:** Tek listede birleştir, aynı içeceğin farklı adlarını birleştir, kaç menüde geçtiğini yaz (yaygınlık).
- Doğrulama: listede her menüden içecek var, her satırda kaynak menü(ler) yazılı.

### Task 2: Eleme ve sınıflandırma

**Files:** aynı çalışma notu.

- [ ] **Step 1:** Her satırı şu kutulardan birine koy: mevcut tarif (yok sayılır), mevcut tarifin aroması, yeni tarif (kahve), yeni tarif (diğer), kapsam dışı (neden), evde yapılamaz (neden).
- [ ] **Step 2:** Aromaları ana tarife bağla. Her aroma için: hangi tarif(ler), Mutfağım'da gereken malzeme, tarifin her yönteminde geçerli mi.
- Doğrulama: her satırın kutusu ve gerekçesi var; Review Focus 1–2 sınırda olanlar gerekçeli.

### Task 3: Yeni tariflerin kaba tanımı

**Files:** aynı çalışma notu.

- [ ] **Step 1:** Her yeni tarif için: TR/EN ad, kategori, bir cümlelik yöntem, yöntemler (ör. makine / moka / makinesiz), gereken malzeme ve ekipman (yeni olanlar işaretli, `src/content/items.ts`'te olmayanlar), etiketler (`TAG_IDS`; yeni etiket gerekiyorsa önerisi), aromalar, en az bir kaynak bağlantısı.
- [ ] **Step 2:** Her yeni tarifin adımlarını kabaca çıkar ve her adım için mevcut sahne (`pour`, `extract`, `froth`, `steam`, `grind`, `bloom`, `stir`, `ice`, `drizzle`, `press`, `timer`) ya da yeni sahne öner. Yeni sahne listesini topla; her yeni sahne için onu kullanacak mevcut tarif adımlarını kataloğu tarayarak yaz (bilinen: Frappé, Dalgona).
- Doğrulama: her yeni tarifte kaynak var; Review Focus 3–4 notları yazılı.

### Task 4: Tezgâh Yolu taslağı ve yeni rozetler

**Files:** aynı çalışma notu.

- [ ] **Step 1:** "Diğer" tariflerden Tezgâh Yolu bölümleri ve durakları öner; her durağın öğrettiği beceri bir cümle (ders kartı değil; kartlar 4. aşamada). Taslak sıra spec §7.
- [ ] **Step 2:** "Diğer" kategorisi için rozet önerileri: ad (TR/EN), kural (`first` / `distinct` / `all` / `tag` / `same` karşılığı), eşik. Tezgâh Yolu bölüm rozetleri ve yarısı/tamam rozetleri. Kahve Yolu'nun iki rozetinin yeni metni ("Kahve Yolu").
- Doğrulama: Review Focus 5; her rozetin TR ve EN adı var.

### Task 5: Aday belgesi ve onay sayfası

**Files:**
- Create: `docs/superpowers/katalog-genisleme-adaylar.md`
- Artifact: TR/EN yan yana onay sayfası (scratchpad'de HTML)

- [ ] **Step 1:** Belgeyi yaz: yeni kahveler, yeni diğer içecekler, aromalar (tarif başına), yeni malzeme ve ekipman, yeni etiketler, yeni sahneler ve onları kullanacak mevcut adımlar, Tezgâh Yolu taslağı, yeni rozetler, elenenler ve nedenleri, kaynaklar.
- [ ] **Step 2:** Artifact sayfasını yayınla (`artifact-design` skill'i önce yüklenir): gruplu, her satırda TR/EN ad, kategori, kısa yöntem, aromalar, sahne. Kullanıcıya bağlantıyı ver.
- [ ] **Step 3:** Kullanıcının düzeltmelerini belgeye işle, onaydan sonra commit:

```bash
git add docs/superpowers/katalog-genisleme-adaylar.md
git commit -m "docs: katalog genişlemesi aday listesi (onaylı)"
```

- [ ] **Step 4:** `docs/superpowers/DEVAM-NOTU.md`'ye durum satırı ekle (spec, aday listesi, sıradaki: altyapı planı) ve commit.
