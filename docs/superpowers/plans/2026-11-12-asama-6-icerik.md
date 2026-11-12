# Aşama 6: İçerik, Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Katalog 29 tarife çıkar. Her tarif kaynaklı ve iki dilli yazılır, kendi fotoğrafını alır. Barista Yolu 18 kahvelik olur.

**Architecture:**
- **Tarifler:** `src/content/recipes/<id>.ts` dosyalarında saf veri olarak durur. Sayısal değerler bağlayıcı referanstan (`docs/superpowers/tarif-kaynaklari.md`) gelir.
- **Testler:** Ekran ve alan mantığı testleri dondurulmuş bir 3 tariflik test kataloğuna bağlanır. Gerçek katalog yalnızca `catalog.test.ts` ve doğrulayıcı tarafından denetlenir.
- **Grup döngüsü:** Her grupta tarif yazımı, bağımsız içerik denetimi, kullanıcı inceleme sayfası ve fotoğraflar sırayla yapılır.

**Tech Stack:** Expo SDK 58 (Expo Go, Android), TypeScript, Jest. Görsel dönüştürme `npx --yes sharp-cli` ile yapılır; projeye bağımlılık eklenmez.

**Spec:** `docs/superpowers/specs/2026-11-12-asama-6-icerik-design.md`. **Bağlayıcı referans:** `docs/superpowers/tarif-kaynaklari.md`.

## Global Constraints

- **Sayısal değerler:** Her tarifteki her gram, ml, °C, süre ve oran `tarif-kaynaklari.md`'deki "seçilen değer"den gelir. Belgede olmayan bir değer tahminle yazılmaz: önce araştırılır, belgeye eklenir, sonra kullanılır.
- **Kullanıcı kararları (tarif-kaynaklari.md §0):**
  - Espresso tek shot (9 g → ~18 g), Doppio çift (18 g → 36 g). Sütlü ve tatlı içecekler çift shot kullanır.
  - Moka pot'a oda sıcaklığında su, sıcak su seçeneği ipucunda.
  - Americano'da önce su, sonra espresso.
  - Frappé, Yunan frappé'sidir (`mikser` yöntemi).
- **Kimlikler değişmez:** `espresso/makine`, `french-press/press`, `latte/makine`, `latte/moka`.
- **Yeni yöntem id'leri:** `makine`, `moka`, `cezve`, `mikser`, `soguk-demleme`, `v60`, `chemex`, `aeropress`. Moka Pot kahvesinde `moka`, French Press'te `press` (mevcut).
- **Kahve malzemesi:** Kahve içeren yöntemler `filtre-kahve` ister; Türk kahvesi `turk-kahvesi`, Dalgona ve Frappé `hazir-kahve` ister. Öğütme inceliği ipucunda yazılır.
- **Süt köpürtücü:** Makine yöntemlerinde zorunlu. Moka yöntemlerinde `optional: true`, ipucunda kavanoz yöntemi anlatılır (tarif-kaynaklari.md §1).
- **İki dil:** Her metin `LocalizedText`'tir, `tr` ve `en` dolu. Birim sembolleri (g, ml, °C) çevrilmez. Arayüz metni gerekirse `tr.ts`/`en.ts`'e eklenir.
- **Animasyon:** Yalnızca mevcut `ANIMATION_TYPES`, `VESSEL_IDS` ve `LIQUID_IDS` kullanılır. `base` en fazla 4 katman, `drizzle` yalnızca `syrup` ya da `chocolate`.
- **Dosya düzenleme:** Edit/Write araçlarıyla yapılır. Python ya da `sed` ile düzenleme yapılmaz; Security Guidance kancalarının görmesi ve satır sonlarının LF kalması için. Commit'ler zincire gömülmeden ayrı bir `git commit` komutuyla yapılır.
- **Testlerin koşulduğu yer:** PowerShell'de önce `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` (büyük `C:`). Komutlar `npx jest <yol>`, `npm test` ve `npx tsc --noEmit`.
- **Git:** Dal `asama-6`. Dosyalar adıyla eklenir, `git commit -a` kullanılmaz. Commit mesajı `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` ile biter.

## Yürütme yöntemi (devam notu: görev başına Claude karar verir)

| Görev | Yöntem |
|---|---|
| 1–2 (test kataloğu, mevcut tarif düzeltmeleri) | Native (`superpowers:executing-plans`); testlerle sıkı kapsanıyor |
| 3 (fotoğraf şablonu) | Ana ajan, `image-generation:image-generation` skill'iyle; kullanıcı deneme görseli üretir |
| 4–8 (gruplar) | Tarifleri ana ajan yazar. Her grubun sonunda temiz bağlamlı bir **içerik denetimi** alt ajanı çalışır, ardından kullanıcı incelemesi yapılır. |
| 9 (Yol ve son doğrulamalar) | Native |
| 10 (aşama sonu) | `code-review` ve `security-review` skill'leri (Skill aracıyla), bağımsız dal incelemesi |

## Review Focus

1. **Yöntem id'si değişirse kayıtlar katalog dışına düşer.** Kullanıcının mevcut `espresso/makine`, `latte/moka` gibi kayıtları korunmalı. Test: Görev 2'deki kimlik regresyonu testi.
2. **Elinde yalnızca öğütülmüş kahve olan kullanıcı** Espresso ve French Press'i yapılabilir görmeli. Test: Görev 2'deki `availability` testi, gerçek katalogla.
3. **Moka yönteminde süt köpürtücüsü olmayan kullanıcı** sütlü kahveyi "bir eksikle" değil, yapılabilir görmeli. Test: Görev 5'te gerçek katalogla yapılabilirlik testi.
4. **İki dil eşliği:** İngilizce metin Türkçeyle aynı sayıları taşımalı (örneğin "18 g" ↔ "18 g"). Test: Görev 2'de, her adımdaki sayıların iki dilde aynı olduğunu kontrol eden katalog testi.
5. **Animasyon parametreleri:** Her yeni adım doğrulayıcıdan geçmeli. Bilinmeyen sıvı ya da kap derleme öncesi yakalanır. Test: her grupta `validateCatalog(...)` boş dizi döner.

---

### Görev 0: Dal

- [ ] `git checkout -b asama-6` (main temiz olmalı).

### Görev 1: Dondurulmuş test kataloğu ve `.webp` taklidi

**Files:**
- Create: `src/test-utils/catalogFixture.ts`
- Modify: `jest.setup.ts`, `package.json` (`moduleNameMapper`), `src/content/__tests__/catalog.test.ts`

**Interfaces:**
- Produces:
  - `FIXTURE_RECIPES: readonly Recipe[]`: bugünkü `espresso`, `latte` ve `french-press` tariflerinin **değer olarak kopyası**. Import değil, kopya; `photo: 1`.
  - `FIXTURE_PATH = ["french-press", "espresso", "latte"]`.
  - `jest.setup.ts` içinde global taklitler:
    - `jest.mock("./src/content/recipes", …)`: `RECIPES = FIXTURE_RECIPES`, `getRecipe` kopyası.
    - `jest.mock("./src/content/path", …)`: `BARISTA_PATH = FIXTURE_PATH`.

**Neden:**
- 14 test dosyası 3 tariflik kataloğa bağlı. Örnekler: Yol'da "0 / 3", Profil'de "4 / 10" rozet, kapanış ekranında "+60 XP", Latte adım metinleri.
- Katalog büyüdükçe bu testlerin değerleri her grupta değişirdi. Dondurulmuş katalogla davranış testleri sabit kalır.
- Gerçek katalog ayrıca `catalog.test.ts`'te denetlenir.

- [ ] **Step 1:** `package.json` → `moduleNameMapper` anahtarı `"\\.(png|webp|ttf|wav)$"` olur (Aşama 1'den ertelenmişti).
- [ ] **Step 2:** `catalogFixture.ts`'i yaz: bugünkü üç tarif dosyasının içeriği birebir kopyalanır, yalnızca `photo` alanı `1` olur.
- [ ] **Step 3:** `jest.setup.ts`'e iki `jest.mock` ekle. `catalog.test.ts`'in başına `jest.unmock("../recipes"); jest.unmock("../path");` ekle; bu dosya gerçek kataloğu denetler.
- [ ] **Step 4:** Tam suite'i koş. Beklenen: 668/668 PASS, değişiklik yok. Bu görev davranışı değiştirmez, testlerin dayandığı veriyi sabitler.
- [ ] **Step 5:** Taklidin gerçekten devrede olduğunu kanıtla:
  1. `src/content/recipes/latte.ts`'teki ilk adım metnini geçici olarak değiştir.
  2. `npx jest __tests__/adim.test.tsx` koş. Beklenen: PASS, çünkü test fixture'daki eski metni görür. Kalırsa taklit çalışmıyor demektir; düzeltilmeden devam edilmez.
  3. Değişikliği geri al.
- [ ] **Step 6:** Commit: `test: ekran ve alan testleri dondurulmuş 3 tariflik kataloğa bağlandı`.

### Görev 2: Sözlük ve mevcut tarif düzeltmeleri

**Files:**
- Modify: `src/content/items.ts`, `src/content/recipes/espresso.ts`, `french-press.ts`, `latte.ts`
- Test: `src/content/__tests__/catalog.test.ts`, yeni `src/domain/__tests__/availability-katalog.test.ts` (başında `jest.unmock`; gerçek katalogla)

**Interfaces:**
- Produces: kimlik regresyon listesi `PRESERVED_IDS = [["espresso","makine"],["french-press","press"],["latte","makine"],["latte","moka"]]`. Bu liste `catalog.test.ts` içinde yaşar.

- [ ] **Step 1: Failing tests (`catalog.test.ts`, gerçek katalog)**
  - **kimlikler korunur:** `PRESERVED_IDS`'teki her çift `getRecipe(r).methods` içinde bulunur.
  - **kahve kuralı:** Hiçbir yöntem `kahve-cekirdegi` istemez.
  - **ölçü ipucu:** Hiçbir metin "ölçü kaşığı" / "coffee scoop" içermez. Espresso ve French Press'in ilk adım ipucu `{ tr: "Terazin yoksa: 1 düz yemek kaşığı yaklaşık 5 g.", en: "No scale? One level tablespoon is about 5 g." }`.
  - **espresso tek shot:** Espresso `makine` yönteminin `filtre-kahve` miktarı `"9 g"`; çekim adımı `amount: 18`.
  - **Moka suyu:** Latte `moka` yönteminin ilk adımı "sıcak" ya da "hot" içermez.
  - **iki dilde aynı sayılar:** Her adımda `tr` ve `en` metinlerindeki sayı dizileri (`/\d+([.,]\d+)?/g`, virgül noktaya çevrilerek) eşittir.
  - **AeroPress yazımı:** Sözlükte `aeropress` adı `{ tr: "AeroPress", en: "AeroPress" }`.
- [ ] **Step 2: Failing test (`availability-katalog.test.ts`, gerçek katalog)**
  - Envanterde yalnızca `filtre-kahve`, `espresso-makinesi` ve `french-press` var. Beklenen: `isMakeable(espresso)` ve `isMakeable(frenchPress)` true.
- [ ] **Step 3:** Koş. Beklenen: FAIL.
- [ ] **Step 4:** Düzeltmeleri yap. Değerler `tarif-kaynaklari.md` §1, §2 ve §7'den alınır:
  - Espresso tek shot: 9 g, ~18 g, 25–30 sn, tek shot sepeti ipucu.
  - French Press ve Latte'de `kahve-cekirdegi` → `filtre-kahve`; öğütme ipucu.
  - Latte Moka: oda sıcaklığında su, sıcak su ipucu. İngilizce "level and untamped".
- [ ] **Step 5:** Koş: `npx jest src/content src/domain` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 6:** Commit: `fix(icerik): mevcut tarifler kaynak belgesine göre düzeltildi`.

### Görev 3: Fotoğraf şablonu ve görsel hattı

**Files:**
- Create: `docs/superpowers/fotograf-sablonu.md`, `assets/photos/_yer-tutucu.webp`

- [ ] **Step 1:** `image-generation:image-generation` skill'ini yükle. Şablon prompt'u yaz:
  - **sabit kısım:** 45°, sıcak ahşap masa, yumuşak gün ışığı, sade krem arka plan, kare kadraj, ışık ve lens dili,
  - **değişken kısım:** `{kahve}`, `{sunum}`.
  - **29 kahvelik sunum tablosu:** bardak ya da fincan türü, görünen katmanlar, süsleme. Tarif-kaynaklari'deki porsiyonlarla tutarlı olmalı; örneğin cortado ~120 ml cam bardak, latte macchiato uzun cam bardakta katmanlı.
- [ ] **Step 2:** **Kullanıcı adımı.** Kullanıcıdan şablonla 1–2 deneme görseli (örn. Latte ve Türk Kahvesi) istenir. Kullanıcı onaylar ya da düzeltme verir; şablon güncellenir.
- [ ] **Step 3: Dönüştürme komutu (belgeye yazılır):**
  ```
  npx --yes sharp-cli@<sabit sürüm> -i <girdi> -o assets/photos/<id>.webp resize 800 800 --fit cover -- --quality <q>
  ```
  - Sürüm, çalıştırmadan önce `npm view sharp-cli version` ile seçilip sabitlenir.
  - Kalite, dosya ~60 KB olacak şekilde 70–80 arasında ayarlanır.
  - Komut scratchpad'deki bir kopyayla denenir. Çalışmazsa scratchpad'de bir Python sanal ortamı kurulur, Pillow ile dönüştürülür (`python -I`).
- [ ] **Step 4:** Mevcut 5 KB'lık yer tutucu PNG'den `_yer-tutucu.webp` üretilir. Fotoğrafı henüz gelmemiş yeni tarifler bunu kullanır.
- [ ] **Step 5:** Commit: `docs(icerik): fotoğraf şablonu ve dönüştürme hattı`.

### Görev 4–8: Gruplar

Her grup aynı döngüyü izler. Grup sırası ve içeriği:

| Görev | Grup | Yeni tarifler | Gözden geçirilen |
|---|---|---|---|
| 4 | Sert & Yoğun | `ristretto`, `doppio`, `lungo`, `americano`, `turk-kahvesi` | `espresso` |
| 5 | Sütlü & Yumuşak | `cappuccino`, `flat-white`, `cortado`, `espresso-macchiato`, `latte-macchiato` | `latte` |
| 6 | Tatlı | `mocha`, `caramel-macchiato`, `vanilla-latte`, `affogato`, `espresso-con-panna`, `dalgona` | |
| 7 | Soğuk | `iced-americano`, `iced-latte`, `iced-mocha`, `cold-brew`, `frappe`, `espresso-tonic` | |
| 8 | Demleme | `v60`, `chemex`, `aeropress`, `moka-pot` | `french-press` |

**Files (her grup):**
- Create: `src/content/recipes/<id>.ts` (her tarif için)
- Modify: `src/content/recipes/index.ts` (`RECIPES` dizisi), `src/content/__tests__/catalog.test.ts`, gerekirse `src/content/items.ts`

**Interfaces:**
- Consumes: `Recipe`, `Method`, `Step` tipleri (`src/content/types.ts`), `AnimationSpec` (`src/animation/types.ts`), mevcut tarif dosyalarının biçimi (`latte.ts`).

**Animasyon eşlemesi (yaklaşık gösterim):**

| İş | Tür ve kap |
|---|---|
| espresso çekme | `extract` / `machine` |
| moka demleme | `steam` / `moka`, `base: ["brewedCoffee"]` |
| süt köpürtme | `froth` / `pitcher` |
| sıvı dökme | `pour`, `liquid` uygun `LiquidId` (dondurma ve krema `foam`, tonik `water`) |
| şurup ya da sos çizgisi | `drizzle` (`syrup` / `chocolate`) |
| buz | `ice` / `glass` |
| karıştırma ve çırpma | `stir` |
| demleme | `bloom` (V60/Chemex), `press` (French press/AeroPress), `timer` (bekleme) |
| Türk kahvesi | `pour` / `cezve` ve `steam` / `cezve` |

**Her grubun adımları**
- [ ] **Step 1: Failing test (`catalog.test.ts`).** Grubun id'leri katalogda bulunur; her birinin yöntem id'leri yukarıdaki tablodaki gibidir (örn. `cappuccino` → `["makine","moka"]`). Grubun etiketi her tarifte vardır.
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Tarifleri yaz. Her sayısal değer `tarif-kaynaklari.md`'den alınır. Zorluk, porsiyon ve tat profili kaynaktaki tanıma göre verilir; örneğin cortado sütlülük 2, flat white 2, latte 3. Fotoğraf için `require("../../../assets/photos/_yer-tutucu.webp")` kullanılır.
- [ ] **Step 4:** Koş: `npx jest src/content` ve `npx tsc --noEmit`. Beklenen: PASS, `validateCatalog` hatası yok.
- [ ] **Step 5:** Commit: `feat(icerik): <grup> tarifleri`.
- [ ] **Step 6: Bağımsız içerik denetimi.** Temiz bağlamlı bir alt ajan gönderilir.
  - İsteminin başında `andrej-karpathy-skills:karpathy-guidelines` ve `superpowers:receiving-code-review`'ı yüklemesi istenir.
  - Girdiler: grubun tarif dosyaları ve `tarif-kaynaklari.md`.
  - Kontrol listesi:
    - her sayısal değer belgedeki seçilen değere uyuyor mu,
    - adım sırası doğru mu,
    - TR ve EN aynı anlamı ve aynı sayıları taşıyor mu,
    - ipuçları aralık dışına çıkıyor mu,
    - zorunlu ve isteğe bağlı ekipman doğru mu.
  - Kod değiştirmez. Bulgular düzeltilir ve testler yeniden koşulur.
- [ ] **Step 7: Kullanıcı inceleme sayfası.**
  - Önce `artifact-design` skill'i yüklenir. Grubun tarifleri tek bir artifact sayfasında yayınlanır: her tarif bir bölüm; yöntemler, malzemeler ve miktarlar, adımlar, ipuçları, süreler, tat profili ve zorluk; TR ve EN yan yana.
  - Sayfa tarif dosyalarından üretilir (elle kopyalanmaz). Üretim, scratchpad'deki bir betikle (`npx tsx` ya da Node) dosyaları okuyarak yapılır.
  - Kullanıcı düzeltme verir. Değer düzeltmesi önce `tarif-kaynaklari.md`'ye, sonra tarife işlenir. Sayfa aynı adresle yeniden yayınlanır.
- [ ] **Step 8: Fotoğraflar (kullanıcı adımı).** Kullanıcı grubun görsellerini şablonla üretir. Her görsel Görev 3'teki komutla dönüştürülür ve tarifin `photo` alanı `<id>.webp`'ye çevrilir. Mevcut tarifler için (`espresso.png` vb.) eski PNG silinir.
- [ ] **Step 9:** Tam suite ve `tsc`. Commit: `feat(icerik): <grup> düzeltmeleri ve fotoğrafları`.

**Görev 5'e ek test (Review Focus 3):** `availability-katalog.test.ts`'e bir durum eklenir. Envanterde yalnızca `moka-pot`, `filtre-kahve` ve `sut` var, süt köpürtücü yok. Beklenen: `isMakeable(latte)` ve `isMakeable(cappuccino)` true. Moka yönteminde köpürtücü isteğe bağlı olduğu için.

### Görev 9: Barista Yolu ve son doğrulamalar

**Files:**
- Modify: `src/content/path.ts`, `src/content/validate.ts`, `src/content/__tests__/catalog.test.ts`, `src/content/__tests__/validate.test.ts`
- Delete: `assets/photos/_yer-tutucu.webp` (artık kullanılmıyorsa), eski PNG'ler

- [ ] **Step 1: Failing tests**
  - `catalog.test.ts`:
    - `RECIPES` 29 tarif, spec §3'teki id'ler.
    - `BARISTA_PATH` spec §4'teki 18 id, bu sırayla.
    - Her tarifin dosyası `assets/photos/<id>.webp`'yi `require` ediyor ve dosya diskte var (`fs`).
    - Hiçbir tarif `_yer-tutucu` kullanmıyor.
  - `validate.test.ts`: `validateCatalog`, hiç tarifi olmayan bir etiket için `"tag soguk: no recipe"` hatası verir.
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Uygula: `BARISTA_PATH`, etiket kontrolü ve kullanılmayan dosyaların silinmesi.
- [ ] **Step 4:** Tam suite ve `tsc`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(icerik): 18 kahvelik Barista Yolu ve katalog doğrulamaları`.

### Görev 10: Aşama sonu

- [ ] **Step 1:** Tam suite (`npm test`, büyük `C:` yoldan) ve `npx tsc --noEmit`. Test sayısı not edilir.
- [ ] **Step 2:** `code-review` skill'i (Skill aracıyla, `high main..asama-6`) ve `security-review` skill'i çalıştırılır. Bulgular test önce düzeltilir.
- [ ] **Step 3:** Bağımsız dal incelemesi: alt ajan `superpowers:requesting-code-review` yöntemiyle, Review Focus maddelerine bakarak inceler.
- [ ] **Step 4:** `docs/superpowers/asama-6-kararlar.md` yazılır, `DEVAM-NOTU.md` güncellenir.
- [ ] **Step 5:** `superpowers:finishing-a-development-branch`. Telefonda deneme listesi:
  1. Her gruptan birer tarifi bizzat yap (ana spec §10.2).
  2. Fotoğrafların kare ve tutarlı görünmesi.
  3. Keşfet'te "Şu an yapabileceklerin" şeridinin dolması.
  4. Yol'un 18 kahve göstermesi.
  5. Animasyonların yaklaşık gösterimlerinin anlaşılır olması.
