# Aşama 3 — Mutfağım — Tasarım Dokümanı (Spec)

- **Tarih:** 2026-11-11
- **Durum:** Taslak. Kullanıcı incelemesi bekleniyor.
- **Ana spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md`. Bu doküman ana spec'in §4.1, §4.3, §4.5, §5.1, §5.2, §7.3 ve §7.4 bölümlerini ayrıntılandırır ve bazı noktalarda değiştirir (bkz. §8).
- **Görsel dil:** `2026-11-11-tasarim-gecisi-design.md` ("Bar tezgâhı"). Bu dokümandaki ekranlar o dilin renk, yazı ve biçim kurallarına uyar.

---

## 1. Amaç

Kahveden anlamayan bir kullanıcı mutfağında olanları işaretler. Uygulama da ona elindekiyle hangi kahveleri hemen yapabileceğini ve hangilerinin tek bir öğe eksik kaldığını gösterir. Eksikler alışveriş listesine eklenir. Alınan öğe listeden envantere aktarılır.

**Başarı ölçütü:** Telefonda (Expo Go), iki dilde ve iki temada şu akış sorunsuz çalışır:
1. Keşfet'te "Mutfağını tanıt"a dokunulur.
2. Envanterde öğeler işaretlenir. Bu sırada yapılabilir kahve sayısı canlı olarak değişir.
3. Keşfet'e dönülür. "Şu an yapabileceklerin" ve "Bir eksikle" şeritleri doğru tarifleri gösterir.
4. Detay'da eksikler listeye eklenir.
5. Alışveriş listesinde işaretlenen öğe envantere aktarılır.
6. Uygulama kapatılıp açıldığında envanter ve liste yerinde durur.

Tüm testler ve `tsc` geçer.

## 2. Kullanıcının kararları (beyin fırtınası, 2026-11-11)

1. **Temel öğeler:** Su, fincan ve bardak hep var sayılır. Envanter listesinde görünmez, hiçbir zaman eksik sayılmaz, alışveriş listesine eklenmez. Detay'da yine listelenir.
2. **"Mutfağını tanıt"** doğrudan Mutfağım'ın Envanter görünümünü açar. Ayrı bir kurulum sihirbazı yoktur.
3. **Çekirdek ve değirmen:** Envanterde kahve çekirdeği ile kahve değirmeni birlikte varsa öğütülmüş kahve de var sayılır. Bu tek bir kuraldır, genel bir "yerine geçer" sistemi kurulmaz.
4. **Terazi isteğe bağlıdır.** Bunun için ekipman satırları da malzemeler gibi `optional` alanı alır.
5. **Alışveriş listesine** yalnızca Detay ekranından eklenir.
6. **"Envantere ekle?" sorusu** Android'in kendi onay penceresiyle (`Alert`) sorulur.
7. **Kullanıcı durumu** Zustand deposunda tutulur ve kv-store'a kaydedilir.
8. **Keşfet şeritleri** etiket filtresinden etkilenmez ve filtre çiplerinin üstünde durur.

## 3. İçerik modeli

### 3.1 Sözlük (`src/content/items.ts`, `types.ts`)

```ts
interface Item {
  id: string;
  name: LocalizedText;
  kind: "ingredient" | "equipment";
  category: LocalizedText;
  basic?: true;   // hep var sayılır (su, fincan, bardak)
}
```

`su`, `fincan` ve `bardak` öğelerinde `basic: true` işaretlidir.

### 3.2 Yöntem

```ts
interface Method {
  id: string;
  label: LocalizedText;
  equipment: { itemId: string; optional?: boolean }[];   // önceden string[]
  ingredients: { itemId: string; amount: LocalizedText; optional?: boolean }[];
  steps: Step[];
}
```

- Espresso ve French Press tariflerinde `terazi` artık `optional: true`.
- Bu iki tarifte kahvenin tartıldığı adıma iki dilli bir ipucu eklenir. Türkçesi: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g." İngilizcesi: "No scale? One coffee scoop is about 7 g." Adımda zaten bir ipucu varsa yeni metin onun sonuna eklenir.
- `RequirementList` ve ekipmanı okuyan diğer kodlar bu yeni biçime geçer.

### 3.3 Doğrulayıcı (`validateCatalog`)

Mevcut kontroller yeni ekipman biçimine uyarlanır. Ekipman alanındaki her `itemId` sözlükte bulunmalı ve `kind` değeri `equipment` olmalıdır. Buna iki kontrol eklenir (Aşama 1'den ertelenmişti):
- Bir tarifteki yöntem id'leri benzersizdir.
- Bir yöntemde, ekipman ve malzemeler birlikte sayıldığında, aynı `itemId` iki kez geçmez.

## 4. Alan mantığı (`src/domain/`, saf TypeScript)

### 4.1 `availability.ts`

```ts
type Inventory = { ids: string[]; updatedAt: number };

has(inv: Inventory, itemId: string): boolean
missingFor(method: Method, inv: Inventory): string[]
bestMethod(recipe: Recipe, inv: Inventory): Method
isMakeable(recipe: Recipe, inv: Inventory): boolean
oneMissing(recipe: Recipe, inv: Inventory): { methodId: string; itemId: string } | null
```

- `has`:
  - Temel öğe için her zaman `true`.
  - Diğer öğeler için `inv.ids` içinde olup olmadığına bakar.
  - `filtre-kahve` için ek kural: `kahve-cekirdegi` ve `kahve-degirmeni` birlikte varsa `true` döner.
- `missingFor`: İsteğe bağlı olmayan ekipman ve malzemelerden `has` değeri `false` olanları verir. Sıra tarifteki sıradır, önce ekipmanlar gelir.
- `bestMethod`: En az eksiği olan yöntemi verir. Eşitlikte tarifteki ilk yöntem seçilir.
- `isMakeable`: En az bir yöntemde eksik yoksa `true` döner.
- `oneMissing`: Tarif yapılamıyorsa ve `bestMethod` ile seçilen yöntemde tam 1 eksik varsa o yöntemi ve eksik öğeyi verir. Diğer durumlarda `null` döner. Yapılabilen bir tarif "Bir eksikle" şeridine girmez.

### 4.2 `shopping.ts`

```ts
type ShoppingList = { items: { itemId: string; checked: boolean }[]; updatedAt: number };

toggleInventory(inv, itemId, now): Inventory
addMissing(list, itemIds, now): ShoppingList
removeFromList(list, itemId, now): ShoppingList
toggleChecked(list, itemId, now): ShoppingList
clearChecked(list, now): ShoppingList
moveToInventory(inv, list, itemId, now): { inventory: Inventory; shoppingList: ShoppingList }
```

- `addMissing`: Listede zaten olan öğeleri atlar, kalanları işaretsiz olarak sona ekler.
- `moveToInventory`: Öğeyi envantere ekler ve listeden çıkarır.
- **Değişmezlik kuralı:** Fonksiyonlar girdiyi değiştirmez. İçerik gerçekten değişmediyse aynı nesneyi döndürür ve `updatedAt` güncellenmez. Örnekler: listede zaten olan bir öğeyi eklemek, işaretli öğe yokken `clearChecked` çağırmak. Aşama 5'teki "son yazan kazanır" birleştirmesi bu kurala dayanır.

## 5. Depo ve kalıcılık (`src/store/userStore.ts`)

- **Bağımlılık:** `zustand`, `npx expo install zustand` ile kurulur. Saf JavaScript olduğu için Expo Go'da çalışır.
- **Depo içeriği:** `inventory`, `shoppingList` ve altı işlem: `toggleInventory`, `addMissing`, `removeFromList`, `toggleChecked`, `moveToInventory`, `clearChecked`. Her işlem §4.2'deki saf fonksiyonu `Date.now()` ile çağırır ve sonucu depoya yazar. Deponun kendi mantığı yoktur.
- **Kayıt anahtarı ve biçimi:** Anahtar `"user-state"`, içerik `{ v: 1, inventory, shoppingList }` biçiminde bir JSON.
- **Okuma:**
  - Depo oluşturulurken `kv.getItemSync` ile bir kez okunur. Böylece ilk karede doğru veri görünür.
  - Okunan değer saf ve testli `parseStoredUserState(raw)` fonksiyonundan geçer:
    - JSON bozuksa, biçim tanınmıyorsa ya da `v` değeri 1 değilse boş durum döner.
    - Sözlükte olmayan id'ler atılır. Temel öğelerin id'leri de atılır.
- **Yazma:** Depoya `subscribe` ile bağlanılır. Durum her değiştiğinde `kv.setItemSync` ile yazılır. Yazma hatası yutulur, tema ve dil sağlayıcılarında olduğu gibi.
- **Kullanım:** Zustand'ın `persist` ara katmanı kullanılmaz. Ekranlar depodan yalnızca ihtiyaç duydukları parçayı seçer. Şeritler, yapılabilir kahve sayısı ve yöntem seçimi gibi türetilmiş değerler ekranlarda `useMemo` ile hesaplanır ve saklanmaz.
- **Testler:** Jest'teki kv-store taklidi herhangi bir anahtarı tutabilen genel bir taklide genişletilir; mevcut `lang` ve `theme` yardımcıları korunur. Depo her testten önce boş duruma sıfırlanır.

## 6. Ekranlar

Tüm yeni metinler `src/strings/tr.ts` ve `en.ts` sözlüklerine iki dilde yazılır.

### 6.1 Ortak bileşen: onay dairesi

- 24 dp çaplı bir dairedir.
- İşaretsiz hâli `track` renginde dolu bir dairedir.
- İşaretli hâli `accent` (yeşil, `#7FA67A`) renginde bir dairedir. İçinde espresso (`#3B2418`) renginde bir ✓ simgesi bulunur. Bu renkler iki temada da aynıdır; ✓ simgesi yeşil zemin üzerinde yaklaşık 5:1 kontrast verir.
- Kenarlık kullanılmaz.
- Mutfağım'da ve Detay'da kullanılır. Anlamı her iki yerde de "mutfağında var" demektir.

### 6.2 Mutfağım (`app/(tabs)/mutfagim.tsx`)

```
Mutfağım                          ← display
( Envanter | Alışveriş 3 )        ← Segmented; sayı = işaretsiz liste öğesi (0 ise sayı yazılmaz)
2  kahve yapabilirsin             ← iri rakam (number rengi) + body
Kahve makineleri                  ← cardTitle
┌───────────────────────────┐
│ Espresso makinesi       ◉ │     ← surface, köşe 16, satırlar arası divider
└───────────────────────────┘
```

**Envanter görünümü**

- **Yapılabilir kahve sayısı:** Görünümün üstündeki iri rakam, envanterle şu an yapılabilen kahve sayısıdır (`isMakeable`). Ekranın akılda kalan öğesi budur; her işaretlemeyle anında güncellenir. Sayı 0 olduğunda da gösterilir.
- **Kategoriler:**
  - Her kategori `cardTitle` başlığı ve altında bir `surface` listesi olarak gösterilir.
  - Önce ekipman kategorileri, sonra malzeme kategorileri gelir. Her grubun içinde kategoriler, sözlükte ilk göründükleri sırayla dizilir.
  - Temel öğeler listede gösterilmez.
- **Satırlar:**
  - Satırın tamamı dokunulabilir ve en az 48 dp yüksekliğindedir.
  - Ad solda, onay dairesi sağdadır.
  - Erişilebilirlik: `accessibilityRole="checkbox"` ve `accessibilityState.checked` taşır.
  - Dokunulunca `toggleInventory` çağrılır.

**Alışveriş görünümü**

- **Sıralama:** Satırlar eklenme sırasıyla dizilir, kategori başlığı yoktur. Satır yapısı envanterdekiyle aynıdır.
- **İşaretsiz satıra dokunulunca:** `toggleChecked` çağrılır, ardından bir `Alert` açılır. Türkçe metni: "Süt envantere eklensin mi?", düğmeleri "Hayır" ve "Ekle".
  - "Ekle" seçilirse `moveToInventory` çağrılır.
  - "Hayır" seçilirse ya da pencere geri tuşuyla kapatılırsa öğe listede işaretli kalır (`cancelable: true`).
- **İşaretli satıra dokunulunca:** `toggleChecked` çağrılır ve işaret kalkar. Pencere açılmaz.
- **"İşaretlileri temizle":** İkincil `Button`. Yalnızca işaretli öğe varken görünür ve `clearChecked` çağırır.
- **Boş liste:** `displaySmall` boyutunda "Listen boş", altında `body` boyutunda ve `textMuted` renginde "Bir kahvenin sayfasından eksikleri listeye ekleyebilirsin" yazar.

**Görünüm seçimi**

- Ekran `?gorunum=alisveris` parametresi alırsa Alışveriş görünümüyle açılır. Parametre yoksa ya da başka bir değer taşıyorsa Envanter görünümüyle açılır.
- Görünüm ekranın kendi durumunda tutulur, kaydedilmez.

### 6.3 Keşfet (`app/(tabs)/index.tsx`)

```
Bugün ne içelim?
2  Şu an yapabileceklerin         ← iri rakam + cardTitle
[mini kart][mini kart]  →         ← yatay şerit
1  Bir eksikle
[mini kart: Latte / Eksik: Süt] →
(Sert ve yoğun)(Sütlü ve yumuşak)…  ← filtre çipleri
[kart ızgarası]                   ← yalnızca bu kısım filtrelenir
```

- **Şeritlerin yeri:** Başlık ile filtre çiplerinin arasında dururlar. Şeritler etiket filtresinden etkilenmez; her zaman tüm katalogdan hesaplanır.
- **Şeritler:**
  - **"Şu an yapabileceklerin":** `isMakeable` olan tarifler.
  - **"Bir eksikle":** `oneMissing` sonucu `null` olmayan tarifler.
  - Her şeridin başında iri rakamla tarif sayısı ve `cardTitle` başlık bulunur.
  - Her şerit yalnızca içinde tarif varsa gösterilir.
  - Tarifler katalogdaki sırayla dizilir.
- **Mini kart:**
  - 140 dp genişliğindedir. 80 dp yüksekliğinde, köşesi 14 olan bir fotoğraf, altında `cardTitle` ile tarif adı.
  - "Bir eksikle" kartında adın altında `caption` boyutunda ve `textMuted` renginde eksik öğe yazar ("Eksik: Süt").
  - Dokunulunca Detay açılır.
  - Ekran okuyucu etiketi tarif adını, "Bir eksikle" kartında ayrıca eksik öğeyi içerir.
- **Envanter boşken:** Temel öğeler sayılmadan envanter boşsa iki şerit yerine `surface` zeminli, köşesi 20 olan bir blok görünür:
  - `displaySmall` başlık: "Mutfağında ne var?"
  - `body` açıklama: "Elindekileri işaretle, yapabileceğin kahveleri gösterelim."
  - Birincil `Button`: "Mutfağını tanıt". Mutfağım'ı açar.
- **Envanter dolu ama iki şerit de boşken:** Bu alanda hiçbir şey gösterilmez.

### 6.4 Kahve Detayı (`app/kahve/[id]/index.tsx`, `src/ui/RequirementList.tsx`)

- **Varsayılan yöntem:** Ekran açılırken (`useState` başlangıç değeri) `bestMethod` ile seçilir. Ekran açıkken envanter değişse de kullanıcının yöntem seçimi değişmez.
- **Satır göstergesi:**
  - Ekipman ve malzeme satırlarında adın soluna §6.1'deki onay dairesi eklenir. Dairenin işaretli olup olmadığı `has` ile belirlenir; temel öğeler bu yüzden hep işaretli görünür.
  - İsteğe bağlı satırlar bugünkü gibi `textMuted` renginde kalır. Bu kural artık ekipman satırları için de geçerlidir.
- **Ekran okuyucu etiketi:** Mevcut etikete "mutfağında var" ya da "eksik" eklenir. Örnekler:
  - `Süt, 200 ml, mutfağında var`
  - `Şeker, isteğe göre, isteğe bağlı, eksik`
- **Tek tek listeye ekleme (kullanıcı isteği, 2026-11-12):** Mutfakta olmayan her satırın (isteğe bağlılar dahil) sağında 44 dp'lik bir sepet düğmesi bulunur. Öğe listede değilse `basket-outline` (`textMuted`) görünür ve dokununca o öğe listeye eklenir (`addMissing([id])`). Listedeyse `basket` (`selected`) görünür ve dokununca listeden çıkar (`removeFromList`). Satırın ekran okuyucu etiketinin sonuna "listede" eklenir; düğmenin etiketi "<Ad>, listeye ekle" ya da "<Ad>, listeden çıkar" olur. Mutfakta olan öğede düğme yoktur.
- **Alışveriş butonu:** "Yapmaya başla" butonunun üstünde, ikincil bir `Button`. Seçili yöntemin `missingFor` sonucuna göre davranır:
  - Eksik yoksa buton gösterilmez.
  - En az bir eksik listede değilse buton "Eksikleri listeye ekle" yazar ve `addMissing` çağırır.
  - Eksiklerin tamamı listedeyse buton "Alışveriş listesini aç" yazar ve `/mutfagim?gorunum=alisveris` adresini açar.

## 7. Hata durumları

| Durum | Davranış |
|---|---|
| `user-state` kaydı bozuk JSON, tanınmayan biçim ya da `v` değeri 1 değil | Boş durumla açılır, çökmez |
| `getItemSync` hata veriyor | Boş durumla açılır |
| Kayıtta sözlükte olmayan ya da temel öğe id'si var | O id'ler atılır, geri kalanı korunur |
| `setItemSync` hata veriyor | Hata yutulur, uygulama bellekteki durumla devam eder |
| Detay'da bilinmeyen tarif id'si | Mevcut `NotFound` gösterilir |
| `gorunum` parametresi tanınmıyor | Envanter görünümü açılır |
| Onay penceresi geri tuşuyla kapatıldı | "Hayır" sayılır, öğe işaretli kalır |

## 8. Ana spec'te yapılacak güncellemeler

- **§4.1 Keşfet:** Şeritler filtre çiplerinin üstünde durur ve filtreden etkilenmez.
- **§4.3 Mutfağım:** Bu dokümanın §6.2 bölümüne atıf eklenir.
- **§5.1:** `Method.equipment` artık `{ itemId; optional? }[]` biçimindedir.
- **§5.2:** `Item` tipine `basic?: true` alanı eklenir.
- **§7.3:** Temel öğe kuralı ve çekirdek ile değirmen eşdeğerliği eklenir.
- **§7.4:** `updatedAt` yalnızca içerik değişince güncellenir.

## 9. Testler

TDD uygulanır. Türkçe metin bekleyen ekran testleri `setDeviceLanguage("tr")` çağırır.

- **`availability`:**
  - temel öğeler
  - çekirdek ve değirmen eşdeğerliği (ikisi birlikte varken çalışır; yalnızca biri varken çalışmaz)
  - isteğe bağlı ekipman ve malzeme
  - birden fazla yöntem
  - `bestMethod` eşitlik durumu
  - `oneMissing`: yapılabilen tarif şeride girmez, eksik en az eksikli yöntemden seçilir, 2 eksikli tarif şeride girmez
- **`shopping`:**
  - listede olan öğe tekrar eklenmez
  - içerik değişmediğinde aynı nesne döner ve `updatedAt` güncellenmez
  - `moveToInventory` iki tarafı da günceller
  - `clearChecked`
  - `toggleInventory`
- **`parseStoredUserState`:**
  - `null` girdi
  - bozuk JSON
  - yanlış biçim
  - `v` değeri 1 değil
  - bilinmeyen id
  - temel öğe id'si
  - geçerli kayıt
- **Depo:**
  - açılışta kayıt okunur
  - her işlem kv-store'a yazılır
  - yazma hatası yutulur
- **Doğrulayıcı:**
  - yeni ekipman biçimi
  - ekipman alanında malzeme bulunamaz
  - aynı yöntem id'si iki kez geçemez
  - bir yöntemde aynı öğe iki kez geçemez
  - mevcut katalog geçerlidir
- **Mutfağım ekranı:**
  - işaretleme yapılabilir kahve sayısını değiştirir
  - temel öğeler listede görünmez
  - görünüm geçişi ve `gorunum` parametresi
  - alışveriş akışı: `Alert` taklit edilir, "Ekle" ve "Hayır" ayrı ayrı denenir
  - "İşaretlileri temizle"
  - boş liste mesajı
- **Keşfet ekranı:**
  - envanter boşken "Mutfağını tanıt" bloğu görünür ve Mutfağım'ı açar
  - şeritler doğru tarifleri gösterir
  - filtre seçimi şeritleri değiştirmez
- **Detay ekranı:**
  - varsayılan yöntem `bestMethod` ile seçilir
  - satır göstergeleri ve ekran okuyucu etiketleri doğrudur
  - alışveriş butonu üç durumunda doğru davranır

## 10. Kapsam dışı

- Tamamlanma kaydı ve kartlardaki "yapıldı" ✓ işareti (Aşama 4)
- Firebase senkronu ve birleştirme (Aşama 5). Bu aşamadaki `updatedAt` alanı ve biçim sürümü ona hazırlıktır.
- Kalan 26 tarif ve tarif içeriğinin gözden geçirilmesi (Aşama 6)
- Öğe görselleri, kurulum sihirbazı, envanterden ya da Keşfet'ten listeye ekleme
