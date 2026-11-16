# Katalog genişlemesi: Kahveler/Diğerleri, aromalar, Tezgâh Yolu — tasarım

Tarih: 2026-11-16. Durum: kullanıcı onayladı (2026-11-16).

## 1. Amaç ve gerekçe

Uygulama 29 tarifle dar kalıyor (kullanıcı). Starbucks ya da Noto gibi bir kafenin menüsünde çok daha fazla içecek var. Barista yalnızca kahve yapmaz; milkshake, chai, matcha, limonata da işinin parçası. Bu iş kataloğu iki yönde büyütür:

- **Kahve tarafında:** gerçekten farklı yeni kahveler (ör. Cafe Miel, Iced Shaken Espresso, White Mocha) ve mevcut tariflere aroma seçenekleri.
- **Kahve dışında:** kahve bar klasikleri (sıcak çikolata, chai, matcha, milkshake, frappé çeşitleri) ve ferahlatıcılar (limonata, smoothie, frozen, buzlu çaylar).

Kullanıcı kararı (2026-11-16): bu genişleme **yayından önce** yapılır. Önceki "29 tarifle yayınla, sonra genişlet" kararının yerini alır.

## 2. Hedefler, hedef olmayanlar, kaçınılacaklar

**Hedefler**
- Keşfet'te "Bugün ne içelim?" başlığının altında **Kahveler | Diğerleri** sekmeleri.
- Aynı içeceğin aromalı hâlleri (karamel latte, fındıklı latte, çilekli milkshake…) ayrı tarif değil, tarifte **aroma seçeneği**.
- Barista Yolu'nda ikinci yol: **Kahve Yolu | Tezgâh Yolu** (EN: *Coffee Path | Counter Path*).
- Diğer içecekler için yeni rozetler; rozetler Profil'den ayrı bir Rozetler ekranına taşınır (§9).
- Yeni içeceklerin gerektirdiği yeni Adım Modu sahneleri (ör. blender, çalkalama, çırpma); bu sahneler mevcut tariflere de uyuyorsa onlarda da kullanılır (ör. Frappé ve Dalgona'nın çırpma/çalkalama adımları).

**Hedef olmayanlar**
- Bitki çayları, Türk çayı, sahlep (kapsam dışı; kullanıcı A + ferahlatıcıları seçti).
- Alkollü içecekler, latte art (kozmetik; kalıcı karar).
- Kafeye özgü, evde makul olmayan tarifler (ör. özel köpük makinesi, hazır baz karışımlar gerektirenler).
- Kahve Yolu'nun içeriğini değiştirmek (bkz. §6).

**Kaçınılacaklar (başarısızlık sayılır)**
- Birbirinin kopyası kartlarla dolu bir katalog (aromalar bu yüzden seçenek).
- Kaynaksız sayısal değer. Her ölçü, sıcaklık ve süre `docs/superpowers/tarif-kaynaklari.md`'den gelir; kafe menüleri yalnızca aday listesi için kullanılır, ölçü kaynağı sayılmaz.
- Uygulamanın kahve kimliğini kaybetmesi: açılışta Kahveler seçili, Kahve Yolu ilk sekme.

## 3. Kısıtlar

- AGENTS.md: Expo Go (SDK 58), yalnızca Android; yeni yerel modül yok. Her kullanıcı ve tarif metni baştan `tr` + `en` (`LocalizedText`); `validateCatalog` boş metni reddeder.
- Fotoğrafları kullanıcı kendi aracıyla üretir, Claude WebP'ye dönüştürür (Aşama 6 şablonu, spec §10.3).
- Kalıcı XP/rozet kuralı (Aşama 4 kararları): XP, bonus, rozet ve durak "Yaptım!" anında kayda dondurulur; katalog büyüdüğünde kazanılmış hiçbir şey kaybolmaz.
- Telefondaki mevcut kayıtlar test verisi (yayın öncesi); göç yazılmaz ama kayıt okuma kayıpsız kalır (`user-state` sürümü artar).

## 4. Yaklaşım

Değerlendirilen üç yol:

- **A. Hepsi tek dalda.** En kısa görünür, ama çok büyük bir dal olur; içerik onayları altyapıyı bekletir, bir sorun hepsini durdurur.
- **B. Önce altyapı, sonra içerik.** Hangi sahnelerin ve aroma biçimlerinin gerektiği tarifler araştırılmadan bilinmez; altyapı sonradan değişebilir.
- **C. Önce aday listesi, sonra altyapı, sonra içerik grupları, en son Tezgâh Yolu.** Seçilen yol (kullanıcı Claude'un önerisini sordu, Claude C'yi önerdi, kabul edildi). Altyapı gerçek listeye göre bir kez kurulur; her dal ayrı test edilir, ayrı incelenir, telefonda ayrı denenir.

### Aşamalar

1. **Aday listesi (kod yok).** Starbucks, Noto ve benzeri zincirlerin menülerinden, evde yapılabilen ve gerçekten farklı içecekler. Her aday için: kategori (Kahveler/Diğerleri), kaba yöntem, gereken malzeme ve ekipman, gereken sahneler, aroma seçenekleri, hangi aday/tarifin aroması sayılacağı. Kullanıcı listeyi bir artifact sayfasında onaylar. Liste `docs/superpowers/katalog-genisleme-adaylar.md`'ye yazılır.
2. **Altyapı dalı.** §5–§8 (sekmeler, aroma seçeneği, iki yol, yeni sahneler ve mevcut tariflere eklenmesi). Ekran ve alan testleri dondurulmuş test kataloğuna bağlıdır; test kataloğu bir "diğer" tarif, bir aromalı tarif ve iki yol içerecek şekilde genişler.
3. **İçerik dalları.** Aşama 6 yöntemi: grup grup, her değer kaynakla doğrulanır, TR/EN yan yana artifact'le kullanıcı onayı, fotoğraflar grupla birlikte. Önerilen sıra: yeni kahveler ve kahve aromaları (Vanilla Latte'nin Latte'ye dönüşümü dahil) → kahve bar klasikleri → ferahlatıcılar. Her grup ayrı dal ya da aynı dalda ayrı commit grubu; Claude grup büyüklüğüne göre karar verir.
4. **Tezgâh Yolu.** Ders kartları Barista Yolu yöntemiyle: her beceri iddiası kaynakla doğrulanır, `tarif-kaynaklari.md`'ye eklenir, bölüm bölüm TR/EN onayı; içerik `yol-ders-kartlari.json` → `scripts/yol-dersleri.mjs` hattıyla üretilir.

Her aşama sonunda bağımsız inceleme, `code-review` ve `security-review` (kalıcı kural).

## 5. Kahveler | Diğerleri

- **Tarifin kategorisi:** `Recipe`'ye zorunlu bir kategori alanı eklenir (`"kahve" | "diger"`). Matcha ve chai kafeinli olsa da "diğer"dir; kural: içinde kahve olan → Kahveler.
- **Keşfet:** "Bugün ne içelim?" başlığının hemen altında iki sekme, açılışta **Kahveler** seçili. Mevcut `Segmented` bileşeni kullanılır (Claude'un kararı). Filtre çipleri ve tarif listesi seçili sekmeye uygulanır.
- **Şeritler:** "Favorilerin" ve "En sık yaptıkların" her iki sekmede de bütün içecekleri gösterir (Claude'un önerisi, kullanıcı itiraz etmedi): kişisel listelerdir.
- **Etiketler (filtre çipleri):** mevcut beş etiket (sert, sütlü, tatlı, soğuk, demleme) iki sekmede de geçerli; seçili sekmede hiçbir tarifte olmayan etiket gösterilmez. Kahve dışı için yeni etiket gerekip gerekmediği (ör. "meyveli") aday listesinde belirlenir.
- **Profil:** "Sertlik" kahve sertliğidir. "Diğer" kategorisindeki tariflerde sertlik çubuğu hiçbir yerde gösterilmez: kart, şeritler, Detay (Claude'un kararı; kahvesiz içecekte 0 göstermek yanıltıcı). Kural sekmeye değil tarifin kategorisine bağlıdır, çünkü şeritler ve Detay iki kategoriyi birlikte gösterir. Tatlılık ve süt oranı kalır.

## 6. Aroma seçenekleri

- Bir tarif sıfır ya da daha fazla **aroma** tanımlar. Her aroma: `id`, `LocalizedText` adı, seçilince malzeme listesine giren (ya da sade malzemenin yerine geçen) malzeme ve miktar, değişen adım metinleri.
- **Detay:** malzemelerin üstünde "Aroma" satırı (ör. Sade · Vanilya · Karamel · Fındık). Seçim malzeme listesini ve onu anan adım metnini değiştirir; fotoğraf aynı kalır. Adım Modu seçili aromayla açılır. Bir tarifte "Sade" seçeneğinin olup olmadığı tarife göre belirlenir (milkshake'in sadesi olmayabilir).
- **Mutfağım:** her şurup/aroma malzemesi ayrı öğedir. Aromanın malzemesi yoksa o aroma eksik görünür; tarifin kendisi başka bir aromayla yapılabiliyorsa yapılabilir sayılır.
- **Kayıt:** XP, favori, "En sık yaptıkların", rozetler ve Yol tarif başına sayılır; karamel latte ile vanilyalı latte aynı "Latte"dir. Seçilen aroma ileride kullanılabilsin diye kayda yazılır (`Completion` alanı, `user-state` sürümü artar).
- **Vanilla Latte** ayrı tarif olmaktan çıkar, Latte'nin vanilya aroması olur (kullanıcı itiraz etmedi). Katalogda olmayan tarif kaydı silinmez, hesaplar yok sayar (mevcut kural); telefon kayıtları test verisi.
- Hangi tariflerin hangi aromaları alacağı aday listesinde kesinleşir. Taslak: latte, buzlu latte, cappuccino, frappé, milkshake (çilek, muz, çikolata), matcha, smoothie.
- **Aroma mı, yeni tarif mi? (kullanıcı kuralı)** Yapım şekli farklıysa yeni tarif olur; yalnızca tat katılıyorsa (şurup, sos, meyve aroması) aroma olur. Vanilla Latte yeni tarif gerektirmez: yapım şekli Latte'yle aynı, yalnızca şurup eklenir.
- **Aromanın gücü (Claude'un kararı).** Bugünkü Vanilla Latte, Latte'den yalnızca metinle ayrılmıyor: fazladan bir şurup adımı (kendi `pour` syrup sahnesiyle), farklı süt miktarı (180/200 ml), farklı sahne parametreleri (`base: ["syrup", "espresso"]`) ve daha yüksek tatlılık. Bu yüzden bir aroma şunları yapabilir: malzeme ekler ya da çıkarır, kalan malzemenin miktarını değiştirir, adım ekler ya da değiştirir (metin, sahne, süre), tatlılığı değiştirir. Etiketler tarife aittir, aromayla değişmez (ör. Latte "tatlı" filtresinde çıkmaz). XP gerçekten yapılan adım sayısından hesaplanır: aroma bir adım ekliyorsa XP de artar ve kayda dondurulur (`Completion.steps`).
- **Aroma ve yöntem (Claude'un kararı).** Aroma tarifte tanımlanır ve tarifin her yönteminde geçerli olmak zorundadır; yöntem başına ayrı ayarlar olabilir. Yalnızca bazı yöntemlerde geçerli bir aroma olmaz. Bir tarif, herhangi bir yöntem ve aroma ikilisi yapılabiliyorsa yapılabilir sayılır. Detay, "Sade" varsa onu, yoksa yapılabilen ilk aromayı seçili açar. Alışveriş listesine seçili aromanın eksikleri gider.

## 7. Barista Yolu: Kahve Yolu ve Tezgâh Yolu

- Yol sekmesinin üstünde **Kahve Yolu | Tezgâh Yolu** sekmeleri; açılışta Kahve Yolu.
- **Kahve Yolu** bugünkü 5 bölüm / 18 durak, değişmeden (yeni kahveler ona eklenmez; Claude'un kararı, yolun kurs yapısını korumak için).
- **Tezgâh Yolu:** yalnızca "diğer" tarifler. Bölümler araştırmayla çıkar; taslak: Sütlü sıcaklar (sıcak çikolata, chai) → Matcha → Blender (milkshake, smoothie, frozen) → Ferahlatıcılar (limonata, buzlu çay).
- İki yol birbirinden bağımsız: her birinin kendi sırası, kilitli durağı, atlamaları ve "sıradaki durak" kuralı var. Biri bitmeden öbürüne başlanabilir. Bir tarif iki yolda birden durak olamaz.
- Mevcut kurallar her iki yolda aynen: durak, kahve yapıldığı anda o yolun sıradaki durağıysa tamamlanır (`Completion.stop`); bonus = durağı tamamlayan yapış, adım × 5; atlama serbest ve geri alınabilir, atlanan duraktan XP ve rozet gelmez; kilitli durağın ders kartı açılır ama uygulanamaz.
- **Rozetler:** her Tezgâh bölümüne bir bölüm rozeti. "Yolun yarısı" ve "Yol tamam" Kahve Yolu'nun kalır, metinleri "Barista Yolu" yerine "Kahve Yolu" der (Claude'un kararı); Tezgâh Yolu'nun kendi "yarısı" ve "tamam" rozetleri olur. `path` rozet kuralı yol kimliği alır.
- **Eski kayıtlar (Claude'un kararı):** v7'de `stop: true` olan kayıtlar Kahve Yolu'na aittir (o zaman tek yol vardı). Atlamalar (`skipped`) tarif kimliğiyle tutulur; bir tarif tek yolda durak olabildiği için yol ayrımı tarif kimliğinden çıkar.
- Pencereleme (`pathWindow`, `pathTiles`) ve zikzak yerleşim iki yolda da aynı bileşenlerle çalışır.

## 8. Yeni sahneler

- Aday listesi hangi yeni hareketlerin ve kapların gerektiğini belirler. Beklenenler: blender (milkshake, smoothie, frozen), çalkalama (shaker ya da kapaklı kavanoz: Iced Shaken Espresso, Frappé'nin kavanoz yolu), çırpma (mikser/el çırpıcısı: Frappé, Dalgona), belki sıkma (limon) ve demleme/kaynatma (chai, buzlu çay — mevcut `timer`/`pour` yetebilir).
- Her yeni sahne eklenince bütün katalog taranır: o hareketi anlatan mevcut adımlar yeni sahneye geçer (kullanıcı kararı). Bilinen yerler: Frappé'nin "mikserle çırp"/"kavanozda çalkala" ve Dalgona'nın çırpma adımı şu an genel `stir` sahnesiyle gösteriliyor.
- Mevcut kurallar sürer: boşta değişmeyen sahnede kare saati çalışmaz (`idleLoops`), sahne yalnızca görünen sayfa ve komşularında kurulur, gerçek katalog sahne testi (`katalog-sahne.test.ts`) yeni tarifleri de kapsar.

## 9. Rozetler ve sayaçlar

- **Kahve rozetleri yalnızca kahveleri sayar (kullanıcı kararı).** Koleksiyoncu, Kaşif, Gezgin, Soğuk ustası, Sütlü severler, Demleme kaşifi, İlk fincan ve Sabah rutini "kahve" kategorisindeki tariflerle hesaplanır; metinleri doğru kalır. Rozet kurallarına kategori eklenir. Kazanılmış rozet kayda dondurulduğu için kaybolmaz.
- **Diğer içecekler için yeni rozetler (kullanıcı kararı).** Kahve rozetlerine ek olarak "diğer" kategorisi için ayrı rozetler (ör. ilk içecek, N farklı içecek, hepsi, soğuk/ferah içecekler). Tam liste, adları ve eşikleri aday listesiyle birlikte önerilir ve TR/EN onaylanır. Tezgâh Yolu'nun bölüm ve yol rozetleri bunlara ek.
- **Rozetler ekranı (kullanıcı kararı).** Rozetler artık Profil'de listelenmez; çok yer kaplar. Profil'de "Rozetler" adlı bir düğme olur, kazanılan/toplam sayısını gösterir (ör. "Rozetler 7 / 32 ›"). Düğme ayrı bir Rozetler ekranı açar. Ekranda rozetler gruplanır: Kahve, Diğer içecekler, Kahve Yolu, Tezgâh Yolu (Claude'un önerisi). Ad "Rozetler" (Claude'un kararı: uygulamada zaten bu kelime kullanılıyor; "Başarımlar" yeni bir kavram olurdu). Mevcut `BadgeCard` kullanılır; düğme için ortak `Button`.

```
Profil                        Rozetler
┌───────────────────────┐     ┌───────────────────────┐
│ Seviye 4 · 1.240 XP   │     │ ← Rozetler     7 / 32 │
│ ...                   │     │ Kahve                 │
│ [ Rozetler  7 / 32 › ]│ ──▶ │ [■][■][□]             │
│ ...                   │     │ Diğer içecekler       │
└───────────────────────┘     │ [□][□][□]             │
                              │ Kahve Yolu ...        │
                              └───────────────────────┘
```

## 10. Sıradaki adım

Plan aşama aşama yazılır. Önce yalnızca 1. aşama (aday listesi) yapılır; altyapı planı liste onaylandıktan sonra, listeye göre yazılır. Yer tutucu sahne ya da etiketle altyapı kurulmaz.

## 11. Builder'a kalanlar

- Yeni alanların tam tipleri ve `user-state` sürüm adımı.
- Aroma seçiminin Detay → Adım Modu'na nasıl taşındığı (parametre ya da depo).
- Sahnelerin çizimi, `frontend-design` ve mevcut sahne dilinde.
- Grup büyüklükleri ve dal bölümü (§4.3).
