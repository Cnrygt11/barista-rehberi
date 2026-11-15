# Barista Rehberi — Tasarım Dokümanı (Spec)

- **Tarih:** 2026-11-10
- **Durum:** Onaylandı (2026-11-10). Aşama 2 ayrıntıları: `2026-11-11-asama-2-animasyon-design.md` (2026-11-11). Güncellemeler: §15 Çok dil eklendi, yerel depolama MMKV yerine `expo-sqlite/kv-store` (2026-11-10); tasarım geçişi "Bar tezgâhı" ve karanlık mod, bkz. `2026-11-11-tasarim-gecisi-design.md` (2026-11-11)
- **Platform:** Android (ilk sürüm)

---

## 1. Amaç ve Kapsam

### 1.1 Ne yapıyoruz?
Barista olmak isteyenlere ve kafede içtikleri kahveleri evde yapmak isteyenlere yönelik bir mobil rehber uygulaması. Her kahve, gereken malzeme ve ekipmanlarla birlikte adım adım anlatılır. Anlatımda kodla yapılmış vektör animasyonlar kullanılır.

### 1.2 Başarı kriterleri
- Google Play'de yayında, ücretsiz, reklamsız.
- Ayda ~100 indirme hedefi yeterli. Büyük ölçek hedeflenmiyor, mimari buna göre sade tutuluyor.
- Kahveden hiç anlamayan biri, uygulamayı açıp elindeki ekipmanla yapabileceği bir kahveyi bulup baştan sona yapabilmeli.
- 29 kahve, her biri doğru, test edilmiş tarif ve animasyonlu adımlarla.

### 1.3 Kapsam dışı (ilk sürüm)
- iOS (Expo sayesinde ileride kolayca eklenebilir)
- Reklam, uygulama içi satın alma, abonelik (bkz. §9 — gelir için kapı açık)
- Kullanıcıların kendi tarifini eklemesi, sosyal özellikler, yorumlar
- Ekipman satın alma linkleri
- Türkçe ve İngilizce dışında dil

### 1.4 Kararlar ve gerekçeleri

| Karar | Seçim | Gerekçe |
|---|---|---|
| Geliştirme | Kodu Claude yazar, kullanıcı yönlendirir ve test eder | Kullanıcının kodlama deneyimi var, mobil deneyimi yok |
| Platform | Yalnızca Android | Kullanıcının elinde Android telefon var, Play kaydı kolay (25$ tek sefer) |
| Teknoloji | React Native + Expo (TypeScript) | Telefonda anında test, bulutta derleme, Skia/Reanimated ile güçlü animasyon, iOS'a açık kapı |
| Görsel dil | İllüstrasyon + kodla animasyon | İçerik üretim yükü yok, tutarlı stil |
| Thumbnail | Yapay zekâ ile üretilmiş gerçekçi fotoğraf | Tek şablon prompt ile tutarlı katalog görünümü |
| Hesap | İsteğe bağlı Google girişi (Firebase) | Misafir hemen kullanır, giriş yedekleme ve senkronizasyon sağlar |
| Level | Her şey açık + önerilen "Barista Yolu" | Ev kullanıcısını kilitlemez, barista adayına yol sunar |
| Alışveriş | "Evimde ne var" envanteri + "Şu an yapabileceklerin" | Kahveden anlamayan kullanıcının asıl sorusu: "Elimdekiyle ne yapabilirim?" |
| Gelir | Yok (ilk sürüm) | Ölçek küçük, karmaşıklığa değmez |
| Dil | Türkçe + İngilizce (ilk sürümde, tüm uygulama) | Play Store'da çok daha geniş kitle; tarif içeriği evrensel (bkz. §15) |

---

## 2. Teknoloji Yığını

| Alan | Seçim |
|---|---|
| Çatı | Expo (güncel SDK), TypeScript (strict) |
| Navigasyon | Expo Router (dosya tabanlı, alt sekmeler) |
| Dil algılama | `expo-localization` (telefon dili). Çeviri kütüphanesi yok, tipli sözlükler kullanılıyor (bkz. §15) |
| Animasyon | `@shopify/react-native-skia` (çizim) + `react-native-reanimated` (zamanlama, UI thread) |
| Durum yönetimi | Zustand + kalıcı depolama (`expo-sqlite/kv-store`: Expo Go'da da çalışır, Aşama 5'e kadar development build gerekmez) |
| Kimlik doğrulama | Firebase Auth + `@react-native-google-signin/google-signin` |
| Bulut veri | Cloud Firestore (çevrimdışı önbellek açık) |
| Barındırma | Firebase Hosting: gizlilik politikası ve web'den hesap silme sayfası |
| Hata raporlama | Firebase Crashlytics (çökme raporları) |
| Ekran açık kalma | `expo-keep-awake` (Adım Modu'nda) |
| Test | Jest + React Native Testing Library |
| Derleme/yayın | EAS Build (bulutta AAB/APK), EAS Submit |

Kesin paket sürümleri uygulama planında, yazım anındaki güncel uyumlu sürümlere göre sabitlenecek.

**Geliştirme akışı:** Google Sign-In yerel (native) modül gerektirdiği için Expo Go yeterli olmayacak. EAS ile bir kere **development build** APK'sı üretilecek ve kullanıcının telefonuna kurulacak. Sonrasında kod değişiklikleri telefona anında yansır (Fast Refresh).

---

## 3. Mimari

```
┌─ Ekranlar (app/) ──────────────────────────────────┐
│  Keşfet · Barista Yolu · Mutfağım · Profil         │
│  Kahve Detayı · Adım Modu                          │
├─ Animasyon Sistemi (src/animation/) ───────────────┤
│  Sahne = Kap + İçerik katmanları + Efekt           │
│  11 tekrar kullanılabilir animasyon parçası        │
├─ Alan Mantığı (src/domain/) — saf TypeScript ──────┤
│  progression · badges · availability · shopping    │
│  merge (senkron birleştirme)                       │
├─ Veri ─────────────────────────────────────────────┤
│  src/content/  Tarif kataloğu (gömülü, salt okunur)│
│  src/store/    Kullanıcı durumu (kv-store)         │
│  src/sync/     Firestore senkronizasyonu           │
└────────────────────────────────────────────────────┘
```

**İlkeler:**
- **Tarifler uygulamanın içinde.** Uygulama tamamen çevrimdışı çalışır, Firebase yalnızca kullanıcıya ait veriyi tutar.
- **Alan mantığı UI'dan bağımsız.** `src/domain/` React veya Firebase import etmez, saf fonksiyonlardan oluşur ve tamamen birim testle kapsanır.
- **Türetilmiş veri saklanmaz.** XP, level ve rozetler tamamlanma kayıtlarından hesaplanır.
- **Yerel öncelikli.** Her yazma önce cihaza yapılır, senkronizasyon arka planda gerçekleşir.

### 3.1 Klasör yapısı (öneri)

```
app/                      Expo Router ekranları
  (tabs)/index.tsx        Keşfet
  (tabs)/yol.tsx          Barista Yolu
  (tabs)/mutfagim.tsx     Envanter + Alışveriş
  (tabs)/profil.tsx       Profil
  kahve/[id].tsx          Kahve Detayı
  kahve/[id]/adim.tsx     Adım Modu
src/
  content/recipes/*.ts    Her kahve bir dosya
  content/items.ts        Malzeme + ekipman sözlüğü
  content/badges.ts       Rozet tanımları
  content/path.ts         Barista Yolu sırası
  domain/                 Saf mantık + testler
  animation/              Kaplar, katmanlar, parçalar, sahne çalıştırıcı
  store/                  Zustand store + kv-store kalıcılığı
  sync/                   Auth + Firestore senkron
  ui/                     Ortak bileşenler, tema
  strings/tr.ts, en.ts    Tüm arayüz metinleri (en, tr ile aynı tipte)
  i18n/                   Dil seçimi, `t()` ve `loc()` yardımcıları
assets/photos/*.webp      Thumbnail'ler
```

---

## 4. Ekranlar

Alt menüde 4 sekme bulunur.

### 4.1 Keşfet
- Üstte etiket filtreleri (çoklu seçim): **Sert & Yoğun · Sütlü & Yumuşak · Tatlı · Soğuk · Demleme**
- **"Şu an yapabileceklerin"** yatay şeridi (envanter boşsa gizlenir, yerine "Mutfağını tanıt" çağrısı çıkar)
- Şeritler etiket filtresinden etkilenmez ve filtre çiplerinin üstünde durur (`2026-11-11-asama-3-mutfagim-design.md` §6.3)
- **"Bir eksikle yapabileceklerin"** şeridi, eksik öğe adıyla birlikte
- Kahve kartları: fotoğraf, isim, sertlik/tatlılık/sütlülük göstergesi (0–3 nokta), adım sayısı ("5 adımlı"; Detay'ın açılışta seçeceği yöntemin), yapıldıysa ✓ (zorluk 2026-11-13'te kaldırıldı: `specs/2026-11-13-adim-xp-design.md`)

### 4.2 Barista Yolu
- 2026-11-15'ten beri bölümlere ayrılmış bir kurs: 5 bölüm, 18 durak; her durak = ders kartı + kahveyi yaparak uygulama. Duraklar aşağıdan yukarıya zikzak bir yolda. Kullanıcı her durağı atlayabilir (mutfaktan bağımsız); atlanan duraktan XP ve rozet gelmez. Kilit yoktur.
- Ayrıntılar: `2026-11-15-barista-yolu-design.md`; ders metinleri `docs/superpowers/yol-ders-kartlari.json`.

### 4.3 Mutfağım
- **Envanter sekmesi:** Ekipmanlar ve malzemeler kategorili listeler halinde, işaretlenebilir kutularla
- **Alışveriş sekmesi:** Liste; işaretlenen öğe için "Envantere ekleyeyim mi?" sorusu; "İşaretlileri temizle"
- Ayrıntılar: `2026-11-11-asama-3-mutfagim-design.md` §6.2

### 4.4 Profil
- Unvan, level, XP çubuğu, toplam yapılan kahve, rozet ızgarası (kazanılmamışlar soluk)
- Google ile giriş / çıkış, senkron durumu göstergesi
- Ayarlar: **Dil** (Türkçe / English), **Görünüm** (Sistem / Açık / Koyu; varsayılan telefonun teması, seçim telefonda saklanır), animasyonları azalt (sistem ayarını izler, elle de kapatılabilir)
- Gizlilik politikası, **Hesabımı sil**

### 4.5 Kahve Detayı
- Üstte büyük fotoğraf, isim, kısa açıklama, tat profili, seçili yöntemin adım sayısı, porsiyon
- **Yöntem seçici** (birden fazla yöntem varsa): örn. "Espresso makinesiyle / Moka pot ile". Varsayılan olarak envantere en uygun yöntem seçilir.
- Ekipman ve malzeme listesi: envanterde olanlar ✓. İsteğe bağlılar görünür bir etiket almaz; satır soluk renkte gösterilir ve ekran okuyucu etiketine "isteğe bağlı" eklenir
- **"Eksikleri listeye ekle"** butonu (eksik yoksa gizlenir)
- Büyük **"Yapmaya Başla"** butonu

### 4.6 Adım Modu
- Tam ekran, yatay kaydırmalı sayfalar, üstte ilerleme noktaları
- Her sayfada üstte animasyon sahnesi ve "tekrar oynat" butonu, altta talimat, varsa ipucu
- `timerSec` olan adımlarda başlat/duraklat destekli zamanlayıcı. Süre bitince titreşim ve sesli uyarı verilir (uygulama açıkken).
- Ekran bu modda kapanmaz.
- Son sayfa: **"Yaptım! 🎉"** butonu, ardından kazanılan XP animasyonu, level atlama ve yeni rozet gösterimi. Kullanıcı "Yaptım"a basmadan çıkarsa kayıt yapılmaz. Aşama 2'de "Yaptım!" yalnızca "Afiyet olsun" kapanışını gösterir; kayıt ve XP Aşama 4'te eklenir.
- Başka bir adımda çalışan zamanlayıcı varsa üst şeritte kalan süreyi gösteren bir hap görünür; dokununca o adıma dönülür (`2026-11-11-asama-2-animasyon-design.md` §6.3).

---

## 5. Veri Modeli

### 5.1 Tarif kataloğu (gömülü)

```ts
type LocalizedText = { tr: string; en: string };   // iki dil de zorunlu (§15)

type TagId = "sert" | "sutlu" | "tatli" | "soguk" | "demleme";

interface Recipe {
  id: string;                 // "latte"
  name: LocalizedText;        // { tr: "Latte", en: "Latte" }
  description: LocalizedText;
  photo: ImageSourcePropType; // require("assets/photos/latte.webp")
  tags: TagId[];              // en az 1
  profile: { strength: 0|1|2|3; sweetness: 0|1|2|3; milkiness: 0|1|2|3 };
  servingMl: number;
  methods: Method[];          // en az 1
}

interface Method {
  id: string;                 // "makine", "moka"
  label: LocalizedText;       // { tr: "Espresso makinesiyle", en: "With an espresso machine" }
  equipment: { itemId: string; optional?: boolean }[];  // items.ts id'leri (Aşama 3'te string[] yerine)
  ingredients: { itemId: string; amount: LocalizedText; optional?: boolean }[];
  steps: Step[];              // en az 1
}

interface Step {
  text: LocalizedText;
  animation: AnimationSpec;   // bkz. §6
  timerSec?: number;
  tip?: LocalizedText;
}
```

### 5.2 Sözlük (`items.ts`)
```ts
interface Item {
  id: string;                         // "sut", "v60"
  name: LocalizedText;                // { tr: "Süt", en: "Milk" }
  kind: "ingredient" | "equipment";
  category: LocalizedText;            // { tr: "Süt ürünleri", en: "Dairy" }…
  basic?: true;                       // hep var sayılır (su, fincan, bardak)
}
```
Tarifler malzeme ve ekipmanlara yalnızca id ile referans verir.

### 5.3 Kullanıcı durumu

```ts
interface UserState {
  completions: Completion[];          // yalnızca eklenir, silinmez
  inventory:    { ids: string[]; updatedAt: number };
  shoppingList: { items: { itemId: string; checked: boolean }[]; updatedAt: number };
}

interface Completion {
  id: string;        // UUID — birleştirmede tekilliği sağlar
  recipeId: string;
  methodId: string;
  at: number;        // epoch ms
}
```

- XP, level ve rozetler bu durumdan **hesaplanır**, saklanmaz.
- Firestore'da `users/{uid}` belgesinde tutulur. Gelir modeli için `entitlements` alanına yer ayrılmıştır, ancak istemci bu alana **yazamaz** (güvenlik kuralı) ve ilk sürümde hiçbir yerde kullanılmaz.
- Boyut kontrolü: tamamlanma başına ~100 bayt. Firestore'un 1 MB belge sınırına ulaşmak için ~10.000 kayıt gerekir, bu da bu uygulama için pratikte sınırsız demektir.

---

## 6. Animasyon Sistemi

### 6.1 Sahne modeli
Her adım animasyonu üç katmandan kurulur:
1. **Kap:** `cup` (fincan), `glass` (uzun bardak), `demitasse` (espresso fincanı), `pitcher` (süt sürahisi), `v60`, `chemex`, `frenchPress`, `aeropress`, `moka`, `cezve`, `grinder`, `machine`
2. **İçerik:** kabın içindeki sıralı sıvı katmanları (`espresso`, `milk`, `foam`, `water`, `ice`, `syrup`, `chocolate`, `brewedCoffee`, `grounds`). Her katmanın rengi ve yüksekliği canlandırılabilir.
3. **Efekt:** akış, buhar, kabarcık, kaşık, buz, sos çizgisi vb.

```ts
interface AnimationSpec {
  type: AnimationType;
  vessel: VesselId;
  params?: Record<string, number | string>;  // tipe özel, tip güvenli alt türlerle
}
```
Uygulamada `AnimationSpec`, `type` alanına göre ayrışan tipli bir birleşimdir ve sıvılar `LiquidId` listesiyle sınırlıdır (`2026-11-11-asama-2-animasyon-design.md` §3).

### 6.2 Animasyon parçaları

| Tip | Gösterim |
|---|---|
| `pour` | Bir kaptan hedefe sıvı akışı, hedef katman yükselir |
| `extract` | Makineden ince koyu akış, üstte crema oluşur |
| `froth` | Süt kabarır, köpük katmanı büyür, hafif titreşim |
| `steam` | Yükselen buhar kıvrımları (döngüsel) |
| `grind` | Değirmen döner, çekirdekler toza dönüşür |
| `bloom` | Kahve tozu kabarır, kabarcıklar çıkar |
| `stir` | Kaşık döner, katman renkleri karışır |
| `ice` | Buz küpleri düşer, sıvı yükselir |
| `drizzle` | Şurup/sos zikzak çizer |
| `press` | Piston aşağı iner |
| `timer` | Halka geri sayım (zamanlayıcıyla senkron) |

### 6.3 Davranış
- Adım açılınca animasyon bir kez oynar, ardından hafif bir döngü durumuna geçer (örn. buhar). "Tekrar oynat" butonu baştan başlatır.
- Tüm animasyonlar Reanimated paylaşımlı değerleriyle UI thread'de çalışır. Hedef, orta seviye Android cihazlarda 60 fps'tir.
- **Animasyonları azalt** açıksa her sahnenin son karesi statik olarak çizilir. Bu bilgi yalnızca telefonun ayarından okunur; uygulamada ayrı bir ayar yoktur.
- Bilinmeyen bir `type` gelirse uygulama çökmez, statik kap gösterilir. Bu durum ayrıca §11.1'deki tarif doğrulayıcı testiyle derleme öncesinde engellenir.

### 6.4 Görsel stil
- Sıcak palet: krem `#F5EBDD`, karamel `#C68B59`, espresso `#3B2418`, süt beyazı `#FFF8F0`, vurgu olarak yumuşak yeşil
- Yuvarlak hatlar, kalın olmayan konturlar, hafif iç gölgeler, "flat illustration" havası
- Arayüz ve animasyonlar aynı paleti paylaşır (`src/ui/theme.ts`).
- Arayüzün görsel dili ("Bar tezgâhı": Big Shoulders Display + Instrument Sans, iri rakamlar, kenarlıksız yüzeyler), koyu palet ve karanlık mod `2026-11-11-tasarim-gecisi-design.md`'de tanımlıdır. Animasyonlar bu bölümdeki "flat illustration" havasını korur.
- Animasyon stili "Ölçü fişi": düz renk kesit, ölçek çentikleri, iri rakamlı sayaç ve katman adları; sıvı renkleri iki temalı (`2026-11-11-asama-2-animasyon-design.md` §4).

---

## 7. Uygulama Mantığı

### 7.1 XP ve level (`domain/progression.ts`)
- XP, yapılan yöntemin **adım sayısından** gelir (Adım Modu sayfa sayısı; "Yaptım!" anında kayda `steps` olarak dondurulur, `user-state` v4).
- Bir tarifin **ilk** tamamlanması: `adım × 10` XP
- Sonraki tamamlanmalar: her biri `adım × 3` XP. Tarif başına en fazla 5 tekrar XP getirir.
- **Barista Yolu bonusu:** Kullanıcının o anda rotada sıradaki kahvesini ilk kez yapması +%50 XP getirir (yalnızca ilk tamamlamada). "Sıradaki", tamamlanma anındaki rotaya göre belirlenir.
- Tüm hesap, `completions` zaman sırasına göre yeniden oynatılarak yapılır. Bu yüzden deterministiktir.
- Level eşikleri (toplam XP): 0 · 100 · 300 · 600 · 1000 · 1500 · 2100 · …, artış her seviyede 100 büyür.
- Unvanlar: 1–2 **Çırak**, 3–4 **Kahve Meraklısı**, 5–6 **Ev Baristası**, 7–8 **Barista**, 9–10 **Usta Barista**, 11+ **Kahve Gurusu**

### 7.2 Rozetler (`content/badges.ts` + `domain/badges.ts`)
Her rozet, `UserState`'i alıp kazanılıp kazanılmadığını ve kazanma zamanını dönen saf bir kuraldır. İlk set:
- **İlk Fincan:** ilk tamamlama
- **Kâşif:** 5 farklı kahve · **Gezgin:** 15 farklı kahve · **Koleksiyoncu:** tüm kahveler
- **Soğuk Kahve Ustası:** "soguk" etiketli tümü · **Demleme Kâşifi:** "demleme" etiketli tümü · **Sütlü Severler:** "sutlu" etiketli tümü
- **Sabah Rutini:** aynı kahveyi 5 kez yapmak
- **Yolun Yarısı / Barista Yolu Tamam:** rotanın %50'si / %100'ü

### 7.3 Yapılabilirlik (`domain/availability.ts`)
- Bir yöntem, zorunlu (`optional` olmayan) tüm `equipment` ve `ingredients` envanterdeyse **yapılabilir**dir.
- Temel öğeler (`basic`) hep var sayılır. Kahve çekirdeği ve kahve değirmeni birlikte varsa öğütülmüş kahve de var sayılır.
- Bir kahve, en az bir yöntemi yapılabilirse yapılabilir sayılır.
- "Bir eksikle": kahvenin herhangi bir yönteminde tam olarak 1 zorunlu öğe eksikse bu şeride girer. Gösterilen eksik, en az eksikli yöntemden seçilir.

### 7.4 Alışveriş listesi (`domain/shopping.ts`)
- "Eksikleri ekle": seçili yöntemin envanterde olmayan zorunlu öğelerini ekler. Listede zaten olanlar tekrar eklenmez.
- Listeden bir öğe işaretlendiğinde kullanıcıya "Envantere ekle?" diye sorulur. Onaylanırsa öğe envantere eklenir ve listeden çıkar.
- `updatedAt` yalnızca içerik gerçekten değiştiğinde güncellenir (Aşama 5 birleştirmesi için).

---

## 8. Hesap ve Senkronizasyon

### 8.1 Akış
1. İlk açılışta kullanıcı misafirdir ve tüm veri telefondaki kv-store'da tutulur.
2. Profil'den **Google ile giriş** yapılır. Firebase Auth oturumu açılır.
3. **Birleştirme** (`domain/merge.ts`, saf fonksiyon):
   - `completions`: `id`'ye göre birleşim (idempotent, çift sayım olmaz)
   - `inventory` ve `shoppingList`: `updatedAt` değeri büyük olan kazanır (son yazan kazanır)
4. Birleştirilmiş durum hem yerele hem `users/{uid}` belgesine yazılır.
5. Sonraki her değişiklik önce yerele, ardından Firestore'a gider. **Yazmalar toplanır:** son değişiklikten 3 saniye sonra (veya uygulama arka plana geçerken) tek bir belge yazması yapılır. Böylece envanterde art arda yapılan 10 işaretleme 10 yazma değil, 1 yazma olur. Firestore'un çevrimdışı kuyruğu internet gelince gönderir. Uygulama açılışında ve ön plana gelişte uzak belge okunur ve aynı birleştirme uygulanır.
6. **Çıkış yapma:** Yerel veri temizlenir ve kullanıcı boş bir misafir durumuna döner. Veri bulutta durur.

### 8.2 Güvenlik kuralları (Firestore)
- `users/{uid}`: yalnızca `request.auth.uid == uid` okuyup yazabilir.
- `entitlements` alanını istemci değiştiremez.
- Diğer tüm yollar kapalıdır.

### 8.3 Hesap silme (Play Store zorunluluğu)
- **Uygulama içinden:** Profil → Hesabımı sil → onay → Firestore belgesi silinir, Firebase Auth kullanıcısı silinir (gerekirse yeniden kimlik doğrulama istenir), yerel veri temizlenir.
- **Web'den:** Firebase Hosting'de statik bir sayfa. Sayfa, uygulama içinden silme adımlarını anlatır ve uygulamaya erişemeyenler için geliştirici e-postasına hazır bir silme talebi linki (`mailto:`) verir. Talepler 30 gün içinde Firebase konsolundan elle işlenir. Bu sayfanın linki Play Console'a girilir.

### 8.4 Hata durumları

| Durum | Davranış |
|---|---|
| Google girişi iptal / başarısız | Misafir olarak devam edilir, kısa bir bildirim (toast) gösterilir |
| İnternet yok | Uygulama tam çalışır, profilde "senkronize edilmedi" göstergesi çıkar |
| Firestore yazma hatası | Firestore kuyruğu yeniden dener. Kalıcı hata kaydedilir, kullanıcıya gösterge dışında bir şey gösterilmez |
| Yerel veri bozuk / okunamıyor | Varsayılan boş durum yüklenir. Giriş yapılmışsa buluttan geri yüklenir |
| Hesap silmede yeniden kimlik doğrulama gerekli | Google girişi tekrar istenir, sonra silme devam eder |
| Bilinmeyen animasyon tipi | Statik kap gösterilir (bkz. §6.3) |

---

## 9. Gelir İçin Açık Kapılar (uygulanmayacak)
- `users/{uid}.entitlements` alanı ileride "premium" gibi hakları tutabilir. Bu alanı yalnızca sunucu tarafı (ör. ödeme doğrulama fonksiyonu) yazabilecek.
- Tarif modeline ileride `premium?: boolean` eklenebilir.
- İlk sürümde bunlar için hiçbir kod yazılmaz.

---

## 10. İçerik

### 10.1 Kahve listesi (29)

| Grup | Kahveler |
|---|---|
| Sert & Yoğun | Espresso, Ristretto, Doppio, Lungo, Americano, Türk Kahvesi |
| Sütlü & Yumuşak | Latte, Cappuccino, Flat White, Cortado, Espresso Macchiato, Latte Macchiato |
| Tatlı | Mocha, Caramel Macchiato, Vanilla Latte, Affogato, Espresso Con Panna, Dalgona |
| Soğuk | Iced Americano, Iced Latte, Iced Mocha, Cold Brew, Frappé, Espresso Tonic |
| Demleme | V60, Chemex, French Press, AeroPress, Moka Pot |

Etiketler çoklu olabilir (örn. Iced Mocha: `soguk` + `tatli`, Dalgona: `tatli` + `soguk`). Espresso bazlı kahvelerde, mümkün olan yerlerde espresso makinesi yoksa **Moka pot** ve **AeroPress** alternatif yöntemleri tanımlanır.

### 10.2 Tarif doğruluğu
- Tarifler (gramaj, su sıcaklığı, oran, süre) standart barista kaynaklarına göre yazılır.
- Yayından önce kullanıcı en az 5 farklı gruptan birer tarifi bizzat dener.

### 10.3 Thumbnail'ler
- Tek bir şablon prompt kullanılır: aynı açı (45°), aynı sıcak ahşap masa, yumuşak gün ışığı, sade krem arka plan, kare kadraj. Prompt, uygulama planında yazılacak.
- Kullanıcı görselleri yapay zekâ aracıyla üretip teslim eder. Görseller 800×800 WebP olarak sıkıştırılır (her biri ~60 KB hedef).
- Görseller gelene kadar paletle uyumlu yer tutucu görseller kullanılır.

### 10.4 Barista Yolu sırası
2026-11-15'ten beri bölümlerle (`content/path.ts`, `PATH_CHAPTERS`): Demlemenin temeli (French Press → Cold Brew → Türk Kahvesi → Moka Pot) → Elle demleme (V60 → Chemex → AeroPress) → Espresso (Espresso → Ristretto → Americano) → Süt dokusu (Latte → Cappuccino → Flat White → Cortado) → Birleştirme (Mocha → Caramel Macchiato → Iced Latte → Espresso Tonic). `path.ts`, `scripts/yol-dersleri.mjs` ile onaylı JSON'dan üretilir.

---

## 11. Test Stratejisi

### 11.1 Otomatik
- **Alan mantığı (yüksek kapsam):** progression (ilk/tekrar/tavan/bonus/level sınırları), badges (her kural), availability (isteğe bağlı malzeme, çoklu yöntem, bir eksik), shopping (tekrar engelleme, envantere aktarma), merge (idempotentlik, son yazan kazanır, boş taraflar)
- **Tarif doğrulayıcı testi:** tüm tarifleri tarar ve şunları kontrol eder: id'ler benzersiz mi, tüm `itemId`/`equipment` sözlükte var mı, `kind` doğru mu (ekipman alanında malzeme olmamalı), her `animation.type` ve `vessel` tanımlı mı, her tarifin ≥1 etiketi, ≥1 yöntemi, her yöntemin ≥1 adımı var mı, `path.ts`'deki her id mevcut mu, her tarifin fotoğrafı var mı
- **Ekran testleri (az ve kritik):** Keşfet filtreleme, Adım Modu'nda ileri/geri, "Yaptım" butonunun tamamlanma kaydı ekleyip XP'yi güncellemesi
- Senkron katmanı: Firestore çağrıları sahte (mock) bir adaptörle test edilir. Mantık `merge.ts`'de olduğu için adaptör ince tutulur.

### 11.2 Manuel (kullanıcı)
- Her aşama sonunda development build ile telefonda deneme ve geri bildirim
- Animasyonların görsel kalitesi, akıcılık, metinlerin anlaşılırlığı
- Yayın öncesi: giriş/çıkış, iki cihaz senkronu (mümkünse), hesap silme, çevrimdışı kullanım

---

## 12. Yayın

- Play Console kişisel geliştirici hesabı (25$ tek seferlik, kimlik doğrulama).
- **Kapalı test zorunluluğu:** 13 Kasım 2023'ten sonra açılan kişisel hesaplarda, üretime çıkış başvurusundan önce **en az 12 test kullanıcısının 14 gün kesintisiz** kapalı teste kayıtlı kalması gerekiyor. Ayrılanlar olabileceği için **15–20 test kullanıcısı** toplanmalı. İlk yayın için 14 günlük test + başvuru + inceleme ile birlikte ~3 hafta hesaplanmalı.
- Gerekenler: uygulama ikonu, açılış ekranı, mağaza görselleri (ekran görüntüleri + öne çıkan görsel), kısa/uzun açıklama (Türkçe ve İngilizce mağaza sayfaları), gizlilik politikası URL'si, hesap silme URL'si, Veri Güvenliği formu (toplanan veri: e-posta/ad [Google girişi], uygulama etkinliği [tamamlanmalar], çökme kayıtları ve tanılama [Crashlytics]; şifreli aktarım; silme talebi mümkün), içerik derecelendirme anketi.

---

## 13. Beklenenden Fazla Büyüme Planı

**Neden mimari hazır:** Tarifler, animasyonlar ve fotoğraflar uygulamanın içinde. Misafirler Firebase'i hiç kullanmıyor. Giriş yapan her kullanıcı tek bir belge ve yazmalar toplanarak gönderiliyor (§8.1).

**Ücretsiz kota:** Firebase Spark planında Authentication ve Crashlytics kullanıcı sayısından bağımsız olarak ücretsiz. Firestore'da günde 50.000 okuma ve 20.000 yazma ücretsiz. Kaba tahmine göre bu sınır, her gün birkaç bin aktif ve giriş yapmış kullanıcıya karşılık geliyor.

| Aşama | Tetikleyici | Eylem |
|---|---|---|
| Normal | ~100–5.000 indirme/ay | Hiçbir şey |
| Kotaya yaklaşma | Firebase kullanım uyarısı | Blaze (kullandıkça öde) planına geçiş. **İlk iş:** Google Cloud'da bütçe alarmı kurulur (örn. aylık 5$, %50/%90/%100 uyarıları) |
| İçerik talebi | Yeni kahve istekleri | Yeni tarif dosyası eklenir, uygulama güncellemesiyle yayınlanır |
| Gelir | Kullanıcı tabanı yeterli | §9'daki `entitlements` kapısı kullanılır, ayrı bir spec yazılır |
| iOS talebi | Kullanıcı istekleri | Aynı Expo kodu iOS'ta derlenir. Ek iş: Apple Developer hesabı, Apple ile giriş (Apple kuralı), App Store girdileri |
| Kalite | Crashlytics'te hata artışı | Raporlara göre öncelikli düzeltme sürümü yayınlanır |

---

## 14. Aşamalar

Her aşama telefonda denenebilir bir ara sürümle biter.

1. **İskelet:** Expo projesi, sekmeler, tema, tip tanımları, sözlük, 3 örnek tarif, Keşfet + Detay ekranları, tarif doğrulayıcı testi
1b. **Çok dil altyapısı:** `LocalizedText`, `en.ts`, dil seçimi (telefon dili + Profil ayarı), 3 tarif ve sözlüğün İngilizcesi, doğrulayıcıya dil kontrolü (§15)
1c. **Tasarım geçişi:** "Bar tezgâhı" görsel dili, karanlık mod (Sistem / Açık / Koyu), yazı tipleri, Keşfet, Detay, Profil, sekme çubuğu ve "Yakında" ekranları (`2026-11-11-tasarim-gecisi-design.md`)
2. **Animasyon sistemi:** kaplar, katmanlar, 11 parça, Adım Modu (zamanlayıcı, ekran açık kalma, animasyonları azalt)
3. **Mutfağım:** envanter, yapılabilirlik, "bir eksikle", alışveriş listesi
4. **Level:** tamamlanma kaydı, XP/level, rozetler, Barista Yolu, Profil
5. **Hesap:** Firebase kurulumu, development build, Google girişi, birleştirme, senkron, çıkış, hesap silme, güvenlik kuralları, Crashlytics
6. **İçerik:** 29 tarifin tamamı, thumbnail şablon promptu, fotoğrafların eklenmesi
7. **Yayın:** ikon, açılış ekranı, gizlilik politikası + silme sayfası (Hosting), mağaza girdileri, kapalı test (14 gün), üretim başvurusu

Uygulama planı bu aşamaları sırayla, test-önce adımlarla detaylandıracak.

**Sıra değişikliği (2026-11-12, kullanıcı kararı):** Aşama 6 (İçerik), Aşama 5'ten (Hesap) önce yapılır. Uygulanan sıra 4 → 6 → 5 → 7.

Gerekçeler:
- Uygulama hesapsız tam çalışıyor. Yayından önce kullanıcı olmadığı için senkronun değeri yok.
- Asıl değer ve risk içerikte.
- Senkron için gereken veri modeli kararları (kayıt kimliği, `at` + `id` sırası, kayıtlar silinmez) Aşama 4'te verildi.
- Hesap için gereken development build, yayın derlemesiyle aynı dönemde yapılınca yerel modül işleri tek seferde toplanır.

**İkinci sıra değişikliği (2026-11-13, kullanıcı kararı):** Aşama 7 (Yayın), Aşama 5'ten (Hesap) önce yapılır. Uygulanan sıra 4 → 6 → 7 → 5. İlk sürüm hesapsız yayınlanır; Google girişi, senkron ve Crashlytics Play onayından sonra güncellemeyle gelir. İlk sürümde hesap silme sayfası gerekmez ve Veri Güvenliği formunda kişisel veri toplanmaz.

Araştırma notu: Google girişi Expo Go'da çalışmaz, development build gerekir (Expo'nun Google kimlik doğrulama rehberi). Google, Android'deki eski giriş SDK'sının yerine Credential Manager'ı öneriyor. Aşama 5'te giriş kütüphanesi buna göre seçilecek.

---

## 15. Çok Dil (Türkçe + İngilizce)

**Kapsam:** Uygulamanın tamamı iki dilli: arayüz metinleri, tarif içeriği (ad, açıklama, yöntem adı, adım, ipucu, miktar metni), malzeme/ekipman adları ve kategorileri, etiketler, rozetler, unvanlar, gizlilik politikası, hesap silme sayfası ve Play Store mağaza sayfası.

**Dil seçimi:**
- İlk açılışta telefonun dili (`expo-localization`) Türkçeyse `tr`, diğer tüm dillerde `en`.
- Profil → Ayarlar → Dil ile elle değiştirilir. Seçim telefonda (kv-store) saklanır, senkronize edilmez.
- Dil değişince tüm ekranlar anında güncellenir.

**Yapı:**
- `src/strings/tr.ts` kaynak sözlüktür. `en.ts`, `tr`'nin yapısından türetilen `Strings` tipindedir (metinler serbest, anahtarlar aynı), eksik bir anahtar derleme hatası verir.
- `t()` aktif dilin arayüz sözlüğünü, `loc(text: LocalizedText)` aktif dildeki metni döndürür.
- Etiket, rozet ve unvan adları da `LocalizedText` olarak tutulur.
- Birimler iki dilde de metrik (g, ml, °C).
- Id'ler, kullanıcı verisi ve Firestore belgesi dilden bağımsızdır, dil değişimi veriyi etkilemez.

**Doğrulama:**
- Tarif doğrulayıcısı (§11.1) her `LocalizedText` alanında iki dilin de boş olmayan bir metin içerdiğini kontrol eder.
- İngilizce çevirileri Claude yazar, kullanıcı her gruptan en az bir tarifi gözden geçirir.

**Zamanlama:** Aşama 1 tek dilli tamamlanır. Hemen ardından Aşama 1b altyapıyı kurar ve mevcut 3 tarifi çevirir. Sonraki aşamalardaki tüm metinler baştan iki dilli yazılır.
