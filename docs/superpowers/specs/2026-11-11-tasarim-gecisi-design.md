# Tasarım Geçişi "Bar Tezgâhı" — Tasarım Dokümanı (Spec)

- **Tarih:** 2026-11-11
- **Durum:** Onaylandı (2026-11-11)
- **Ana spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (bu doküman §4.1, §4.4, §4.5, §6.4 ve §14'ü günceller; bkz. §9)
- **Sıra:** Aşama 1b'den sonra, Aşama 2'den önce

---

## 1. Amaç

Aşama 1 ve 1b'de çalışan ama "kişiliksiz" görünen arayüze kahve dünyasına özgü bir görsel kimlik vermek ve karanlık mod eklemek. Ekranların davranışı değişmez: aynı veriler, aynı gezinme, aynı filtre ve yöntem mantığı. Yalnızca görünüm, tema ve birkaç yeni metin gelir.

**Başarı ölçütü:** Telefonda (Expo Go) iki dilde ve iki temada Keşfet, Detay, Profil, Barista Yolu ve Mutfağım ekranları tutarlı, okunaklı ve "bar tezgâhı" kimliğini taşır. Mevcut testler geçmeye devam eder.

## 2. Kullanıcının kararları (beyin fırtınası, 2026-11-11)

- Sorun: görünüm kişiliksiz. Palet beğenildi ve korunur.
- Yumuşak ve sıradan stiller (kafe defteri, modern specialty, sıcak illüstrasyon ve onun neo-brutal / gece / poster sürümleri) reddedildi. Seçilen yön: **"Bar tezgâhı"**.
- Kart ve Detay görselleri **gerçekçi fotoğraf** olarak kalır (Aşama 6), **klasik dikdörtgen** çerçevede.
- **Karanlık mod:** varsayılan olarak telefonun temasını izler. Profil'de **Sistem / Açık / Koyu** seçimi olur ve telefonda saklanır.
- Kapsam: ortak tema + Keşfet + Kahve Detayı + sekme çubuğu ve Profil + "Yakında" ekranları (Barista Yolu, Mutfağım).
- Malzeme listesinde isteğe bağlı satır yalnızca adı ("Şeker") ve karşısında miktarı ("isteğe göre") gösterir. "(isteğe bağlı)" görünür etiketi kalkar.
- Teknik yaklaşım: dil yapısıyla aynı kalıpta bir tema sağlayıcı.

## 3. Tasarım dili

### 3.1 Fikir

Kahve barının kendi görsel dili kullanılır: barın arkasındaki menü panoları ve baristanın tarif fişi. **Tek akılda kalan öğe büyük sayılardır.** Porsiyon ve zorluk gibi tarif bilgileri dar ve uzun, iri rakamlarla yazılır. Geri kalan her şey sakin kalır: kenarlık yok, gölge yok, katmanlar yalnızca yüzey rengiyle ayrışır.

### 3.2 Renkler

Mevcut beş renk (`colors`: krem, karamel, espresso, süt, vurgu yeşil) değişmez ve testle kilitli kalır. Tema, bu renklerden ve aşağıdaki türetilmiş tonlardan iki palet kurar.

| Rol | Açık | Koyu | Kullanım |
|---|---|---|---|
| `bg` | krem `#F5EBDD` | gece `#1A110C` | ekran zemini |
| `surface` | süt `#FFF8F0` | kavrulmuş `#2A1C14` | kartlar, listeler, sekme çubuğu, anahtarlar |
| `text` | espresso `#3B2418` | süt `#FFF8F0` | ana metin, başlıklar |
| `textMuted` | `#725E54` | `#C9B4A0` | açıklama, ikincil metin, isteğe bağlı satır |
| `number` | koyu karamel `#9E6234` | açık karamel `#E0A874` | iri rakamlar |
| `track` | `#E3D3BF` | `#4A3528` | gösterge çubuklarının boş kısmı |
| `divider` | `#EFE2D2` | `#3A2A20` | liste satırları arasındaki ince çizgi |
| `selected` | espresso `#3B2418` | karamel `#C68B59` | seçili çip ve anahtar zemini, dolu gösterge |
| `onSelected` | süt `#FFF8F0` | gece `#1A110C` | seçili öğenin metni |
| `accent` | yeşil `#7FA67A` | yeşil `#7FA67A` | "yapılabilir" anlamı için ayrılmıştır (Aşama 3); bu geçişte metin rengi olarak kullanılmaz |

Koyu temada dolu gösterge `text` (süt) rengini kullanır. Açık temada `selected` (espresso) rengini kullanır.

**Kontrast kuralları (testle doğrulanır):**
- `text` ve `textMuted`, hem `bg` hem `surface` üzerinde en az 4,5:1.
- `number`, `bg` ve `surface` üzerinde en az 3:1. Yalnızca 24 punto ve üstü rakamlarda kullanılır.
- `onSelected`, `selected` üzerinde en az 4,5:1.
- Dolu gösterge rengi, `track` üzerinde en az 3:1.

### 3.3 Yazı

İki aile kullanılır, ikisi de `@expo-google-fonts` paketleriyle Expo Go'da yüklenir:
- **Big Shoulders Display** (900): ekran başlıkları, Detay'da kahve adı, iri rakamlar.
- **Instrument Sans** (400, 500, 600): diğer her şey.

| Ad | Aile, ağırlık | Boyut / satır yüksekliği | Nerede |
|---|---|---|---|
| `display` | Big Shoulders 900 | 44 / 52 | ekran başlıkları ("Bugün ne içelim?", "Profil", "Yakında" başlıkları 28 / 34 ile) |
| `hero` | Big Shoulders 900 | 52 / 62 | Detay'da kahve adı |
| `number` | Big Shoulders 900 | 32 / 38 (kart), 28 / 34 (Detay) | porsiyon, zorluk |
| `unit` | Big Shoulders 700 | 16 / 20 | rakamın yanındaki birim ("ml") |
| `cardTitle` | Instrument Sans 600 | 16 / 20 | kart adı, bölüm başlıkları |
| `body` | Instrument Sans 400 | 15 / 22 | açıklama, liste satırları |
| `label` | Instrument Sans 500 | 13 / 18 | çip, anahtar, rakam etiketi |
| `caption` | Instrument Sans 500 | 12 / 16 | sekme etiketi, gösterge etiketi |

Satır yükseklikleri, Big Shoulders'ın alt uzantıları (p, y, ç, ş) ve İ/Ö/Ü işaretleri kırpılmasın diye yazı boyutunun ≈1,2 katıdır (son incelemede ölçüldü).

Büyük harfli etiket ve orta nokta (·) ile birleştirilmiş meta metni kullanılmaz. Kural dışı tek yer, malzeme satırının ekran okuyucu etiketidir (bkz. §4.2). Metinler sola hizalanır. Yalnızca "Yakında" ekranındaki boş durum ortalanır.

Big Shoulders Display'in Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) telefonda doğrulanır (bkz. §8).

### 3.4 Biçim

- Köşe yuvarlaklığı: kart 20, fotoğraf 14, liste yüzeyi 16, çip ve anahtar hap biçiminde (999), geri butonu daire.
- Kenarlık ve gölge kullanılmaz. Tek istisna, Detay'daki geri butonunun fotoğraf üzerinde ayrışması için hafif bir yükseltidir (`elevation` 2).
- Basma geri bildirimi: kart, çip, anahtar ve geri butonunda basılıyken %85 opaklık. Android'de ayrıca `android_ripple` kullanılır.
- Boşluklar mevcut `spacing` ölçeğiyle verilir (4, 8, 16, 24, 32).

## 4. Ekranlar

### 4.1 Keşfet

```
[güvenli alan]
Bugün ne            ← display, sola hizalı, iki satıra kırılabilir
içelim?
(Sert ve yoğun)(Sütlü ve yumuşak)(Tatlı)(Soğuk)(Demleme)   ← yatay kayan çipler
┌──────────────┐ ┌──────────────┐
│ [fotoğraf]   │ │ [fotoğraf]   │   ← dikdörtgen, köşe 14, yükseklik 110
│ Latte        │ │ Espresso     │   ← cardTitle
│ Orta         │ │ Orta         │   ← caption, textMuted (zorluk)
│ 250 ml       │ │ 36 ml        │   ← number + unit, renk `number`
│ Sertlik ▮▯▯  │ │ Sertlik ▮▮▮  │   ← 3 gösterge, her biri etiketli
│ Tatlılık ▮▯▯ │ │ ...          │
│ Sütlülük ▮▮▮ │ │              │
└──────────────┘ └──────────────┘
```
- Zemin `bg`, kartlar `surface`.
- Çipler: boşta `surface` zemin ve `text`; seçili `selected` zemin ve `onSelected` metin. Filtre davranışı değişmez.
- Karttaki iri rakam her zaman tarifin `servingMl` değeridir.
- Gösterge (`ProfileMeter`, eski `ProfileDots`'un yerine): etiket ve 3 bölmeli çubuk. Dolu bölmeler dolu gösterge rengindedir, boşlar `track`. Ekran okuyucu etiketi değişmez: `` `${label}: ${value}/3` ``.
- Tek kalan kartın yarım genişlikte kalması (Aşama 1 düzeltmesi) korunur.
- Boş durum: `display` boyutunda (28 / 34) "Bu filtrelere uyan kahve yok" ve altında `selected` zeminli "Filtreleri temizle" butonu.

### 4.2 Kahve Detayı

```
┌─────────────────────────────┐
│ [fotoğraf, kenardan kenara, │ ← yükseklik 280; durum çubuğu fotoğrafın üstünde, saydam
│  (←) geri butonu]           │ ← daire 44, `surface` zemin, `text` ikon, güvenli alanın altında
└─────────────────────────────┘
Latte                           ← hero
Yumuşak, sütlü ve ...           ← body, textMuted
250        Orta                 ← number; altlarında label: "ml porsiyon", "zorluk"
Sertlik  ▮▯▯                    ← ProfileMeter ×3
Tatlılık ▮▯▯
Sütlülük ▮▮▮
(  Makine  |  Moka pot  )       ← yöntem anahtarı (yalnızca 2+ yöntemde)
Ekipman                         ← cardTitle
┌─────────────────────────────┐
│ Espresso makinesi           │ ← surface, köşe 16, satırlar arası divider
│ Süt köpürtücü               │
└─────────────────────────────┘
Malzemeler
┌─────────────────────────────┐
│ Kahve çekirdeği       18 g  │ ← ad solda, miktar sağda (label, 600)
│ Süt                  200 ml │
│ Şeker          isteğe göre  │ ← isteğe bağlı: tüm satır textMuted
└─────────────────────────────┘
```
- Fotoğraf ekranın üstüne kadar uzanır. Durum çubuğu bu ekranda saydamdır, ikonları açık renktir.
- Geri butonu davranışı değişmez: önceki sayfa varsa oraya, yoksa Keşfet'e. Basma geri bildirimi vardır.
- Yöntem anahtarı: tek yöntemli kahvede gösterilmez. Seçenekler `accessibilityRole="button"` ve `accessibilityState.selected` taşır; mevcut testler bu rolle arıyor.
- Malzeme satırı: görünen metin solda ad, sağda miktardır. "(isteğe bağlı)" görünür ekleri ve " · " ayırıcısı kalkar. İsteğe bağlı satırın ekran okuyucu etiketi `` `${ad}, ${miktar}, ${t.detay.optional}` `` olur. Zorunlu satırın etiketi `` `${ad}, ${miktar}` `` olur.
- "Kahve bulunamadı" durumu: `display` boyutunda (28 / 34) mesaj ve `selected` zeminli "Geri dön" butonu.

### 4.3 Profil

- `display` başlığı "Profil".
- **Dil:** `cardTitle` başlık ve iki seçenekli anahtar (Türkçe / English).
- **Görünüm:** `cardTitle` başlık ve üç seçenekli anahtar (Sistem / Açık / Koyu).
- Anahtarların seçenekleri `accessibilityRole="radio"` ve `accessibilityState.checked` taşır, kapsayıcısı `radiogroup` rolündedir. Seçili seçenek `selected` zemin ve `onSelected` metinle gösterilir.
- Dil anahtarının davranışı değişmez. Görünüm anahtarı seçimi anında uygular ve saklar (bkz. §5.1).

### 4.4 Sekme çubuğu

- Zemin `surface`, üst kenarlık yok.
- Aktif sekme: `text` rengi, `caption` 600 ağırlık, dolu ikon (`cafe`, `map`, `basket`, `person`).
- Pasif sekme: `textMuted` rengi, outline ikon.
- Etiketler dil değişince anında güncellenir (mevcut davranış).

### 4.5 "Yakında" ekranları (Barista Yolu, Mutfağım)

- Zemin `bg`. Ortalanmış `surface` bir blok içinde:
  - 24'lük ikon (`map-outline` / `basket-outline`), renk `number`;
  - `display` 28 / 34 başlık: "Barista Yolu yakında" / "Mutfağım yakında";
  - bir satır `body` açıklama, renk `textMuted`.
- Sayfanın üstünde ekranın adı `display` boyutunda yazar ("Barista Yolu", "Mutfağım").

## 5. Teknik yapı

### 5.1 Tema sağlayıcı (`src/theme/`)

Dil sağlayıcısının (`src/i18n/`) kalıbı izlenir.

- `themeMode.ts` (saf):
  - `type ThemeMode = "system" | "light" | "dark"`
  - `type Scheme = "light" | "dark"`
  - `parseStoredThemeMode(value: string | null | undefined): ThemeMode | null`. Yalnızca üç geçerli değer kabul edilir.
  - `resolveScheme(mode: ThemeMode, system: "light" | "dark" | null | undefined): Scheme`. Mod `system` ise sistem değerini kullanır. Sistem değeri `dark` değilse sonuç `light` olur.
- `palette.ts`: `PALETTES: Record<Scheme, Palette>` (§3.2'deki roller).
- `typography.ts`: §3.3'teki ölçek ve aile adları.
- `ThemeProvider.tsx`:
  - Başlangıçta kv-store `"theme"` anahtarını senkron okur. Okunan değer geçersizse ya da okuma hata verirse mod `system` olur.
  - Sistem teması `useColorScheme()` ile izlenir. Sistem teması değişince ve mod `system` ise uygulama anında değişir.
  - `setMode(mode)` önce durumu günceller, sonra kv'ye yazar. Yazma hatası yutulur.
  - Değer `useMemo` ile sabitlenir.
- `useTheme(): { mode: ThemeMode; setMode(m: ThemeMode): void; scheme: Scheme; c: Palette; type: Typography }`. Sağlayıcı dışında çağrılırsa hata fırlatır (`useLang` gibi).
- `makeStyles(factory: (theme) => StyleSheet)`: bileşen dışında tanımlanan, `scheme` değişince yeniden hesaplanan bir stil kancası üretir.
- Kök `_layout.tsx` sırası: `LanguageProvider`, onun içinde `ThemeProvider`, onun içinde `Stack`. Stack ekran zemini `c.bg`.

Mevcut `src/ui/theme.ts` korunur: `colors` (kilitli), `spacing` ve `radius`. `mutedText` ve eski `typography` kaldırılır; yerlerini `Palette.textMuted` ve `src/theme/typography.ts` alır.

### 5.2 Yazı tipleri

- Bağımlılıklar: `@expo-google-fonts/big-shoulders-display`, `@expo-google-fonts/instrument-sans` (`npx expo install`).
- Kök düzende `useFonts` kullanılır. Yüklenene kadar `expo-splash-screen` açılış ekranını tutar (`preventAutoHideAsync` / `hideAsync`).
- Yükleme hata verirse uygulama sistem yazı tipiyle açılır, çökmez.
- Jest'te yazı tipi yüklemesi paylaşılan kurulum dosyasında taklit edilir: `useFonts` hemen `[true, null]` döner.

### 5.3 Durum çubuğu ve RTL

- `StatusBar` stili temaya uyar: açıkta `dark`, koyuda `light`. Detay ekranında saydamdır ve ikonları açık renktir.
- `app.json`: `["expo-localization", { "supportsRTL": false }]`. Açılışta `I18nManager.allowRTL(false)` çağrılır. Böylece Arapça gibi sağdan sola yazılan dillerdeki telefonlarda İngilizce arayüz aynalanmaz.

### 5.4 Yeni ve değişen metinler (`tr.ts` ve `en.ts`, ikisine birden)

| Anahtar | tr | en |
|---|---|---|
| `ayarlar.theme` | Görünüm | Appearance |
| `ayarlar.themeNames.system` | Sistem | System |
| `ayarlar.themeNames.light` | Açık | Light |
| `ayarlar.themeNames.dark` | Koyu | Dark |
| `detay.servingUnit` | ml porsiyon | ml serving |
| `detay.difficulty` | zorluk | difficulty |
| `yol.title` | Barista Yolu | Barista Path |
| `yol.comingTitle` | Barista Yolu yakında | Barista Path is coming soon |
| `yol.comingBody` | Kolaydan zora sıralı kahve rotası burada açılacak. | A coffee route from easy to hard will open here. |
| `mutfagim.title` | Mutfağım | My Kitchen |
| `mutfagim.comingTitle` | Mutfağım yakında | My Kitchen is coming soon |
| `mutfagim.comingBody` | Evindeki malzemeleri işaretleyip neler yapabileceğini burada göreceksin. | Mark what you have at home and see what you can make here. |

`common.comingSoon` artık kullanılmazsa iki sözlükten de kaldırılır.

## 6. Hata durumları

| Durum | Davranış |
|---|---|
| kv'de geçersiz ya da boş `"theme"` değeri | `system` kullanılır |
| kv okuma hatası | `system` kullanılır, çökme yok |
| kv yazma hatası | Seçim o oturum için uygulanır, hata yutulur |
| Sistem teması okunamıyor (`useColorScheme` null) | `light` |
| Yazı tipi yüklenemiyor | Sistem yazı tipiyle açılır, çökme yok |

## 7. Testler

- **Saf mantık:** `parseStoredThemeMode` (geçerli üç değer, `"fr"`, `""`, `null`) ve `resolveScheme` (3 mod × sistem `light` / `dark` / `null`).
- **Sağlayıcı:**
  - kayıt yoksa sistem teması izlenir;
  - kayıtlı mod sistemin önüne geçer;
  - geçersiz kayıt ve kv okuma/yazma hataları çökmeden ele alınır;
  - `setMode` kv'ye yazar;
  - mod `system` iken sistem teması değişince sonuç değişir.
  Mock'lar paylaşılan kuruluma eklenir (`setSystemScheme`, `setStoredTheme`, kv fırlatma anahtarlarının tema karşılıkları) ve her testten önce sıfırlanır.
- **Kontrast:** §3.2'deki her kural, iki palet için ayrı ayrı test edilir.
- **Ekranlar:**
  - Profil'de "Koyu" seçilince Keşfet zemin rengi koyu palete geçer ve kv'ye `"dark"` yazılır.
  - Görünüm seçenekleri `radio` rolü ve `checked` durumunu taşır.
  - Detay'daki isteğe bağlı satır "Şeker" ve "isteğe göre" metinlerini ayrı ayrı gösterir, ekran okuyucu etiketinde `t.detay.optional` bulunur. Bu test, eski "Şeker · isteğe göre (isteğe bağlı)" testinin yerini alır.
  - "Yakında" ekranları iki dilde başlık ve açıklamayı gösterir.
- **Mevcut testler** (83) geçmeye devam eder. Tek değişiklik, yukarıdaki isteğe bağlı satır testinin yeni gösterime göre güncellenmesidir.

## 8. Telefonda doğrulama (kullanıcı)

- İki temada ve iki dilde tüm ekranlar okunaklı.
- Telefonun teması değişince ve Profil'de "Sistem" seçiliyse uygulama hemen değişiyor. "Açık" ya da "Koyu" seçilince telefonun temasından bağımsız kalıyor. Uygulama kapatılıp açılınca seçim korunuyor.
- Big Shoulders Display'de Türkçe karakterler (ç, ğ, ı, İ, ö, ş, ü) doğru görünüyor.
- Detay'da fotoğraf durum çubuğunun altına uzanıyor, geri butonu basılınca tepki veriyor.
- Uzun İngilizce etiketlerde ("Milky & Smooth", "With an espresso machine") taşma yok.

## 9. Ana spec'e etkiler

Bu doküman onaylanınca ana spec şöyle güncellenir:
- §4.4 Profil: Ayarlar'a **Görünüm** (Sistem / Açık / Koyu) eklenir.
- §4.5 Kahve Detayı: isteğe bağlı malzemeler görünür "(isteğe bağlı)" etiketiyle değil, soluk renkle ve ekran okuyucu etiketiyle belirtilir.
- §6.4 Görsel stil: "Bar tezgâhı" dili, koyu palet ve yazı tipleri için bu dokümana atıf yapılır. Arayüz kenarlıksız yüzeylerle kurulur. Animasyonların "flat illustration" havası Aşama 2'de korunur.
- §14 Aşamalar: 1b ile 2 arasına "1c. Tasarım geçişi (bu doküman)" eklenir.

## 10. Bu geçişte kapanan ertelenmiş işler

Aşama 1 ve 1b kararlar dosyalarında bu geçişe atanmış işler:
- Detay fotoğrafı kenardan kenara ve saydam durum çubuğu (§4.2)
- Geri butonuna basma geri bildirimi (§3.4)
- Profil boş seçenek kontrastı (§4.3, §3.2 kontrast kuralları)
- Seçici kenarlık kontrastı (kenarlık kalkıyor, §3.4)
- RTL aynalanması (§5.3)
- Uzun İngilizce etiketlerde esnek düzen (§8)
- `mutedText` krem zemin sınırlaması (`textMuted`, her iki zeminde 4,5:1)

## 11. Kapsam dışı

- Animasyonlar, Adım Modu, "Yapmaya Başla" butonu (Aşama 2)
- Envanter ✓ işaretleri ve "yapılabilir" yeşili (Aşama 3)
- Gerçek fotoğraflar (Aşama 6). Yer tutucu görseller kalır.
- Uygulama ikonu ve açılış ekranı görseli (Aşama 7). Açılış zemini temaya göre değişmez, krem kalır.
