# Tarif Kaynakları: Aşama 6 referansı

- **Tarih:** 2026-11-12
- **Bağlı spec:** `specs/2026-11-12-asama-6-icerik-design.md`
- **Bağlayıcılık:** Tarifler bu belgedeki **seçilen değerlere** göre yazılır. Bağımsız içerik denetimi de bu belgeye karşı yapılır.
- **Bu belgede olmayan değerler:** Bir değer burada yoksa önce araştırılıp buraya eklenir, sonra tarife girer. Belgede olmayan bir değer tahminle yazılmaz.
- **Aralıklar ve tercih:** Kaynakların çoğu kahve dükkânı ve kavurucu rehberi. Değerler kesin standart değil, kabul gören aralıklar. Belge aralığı ve seçilen değeri birlikte verir. Mümkün olan yerde üreticinin kendi talimatı tercih edilir: AeroPress, Chemex, Bialetti, Hario.
- **Durum işareti:** "Kullanıcı kararı bekliyor" işaretli maddeler kullanıcıya soruldu. Verilen kararlar §0'a işlenir.

## 0. Kullanıcı kararları (2026-11-12)

1. **Frappé:** Orijinal Yunan frappé'si yazılır. Hazır kahve, şeker ve az su mikserle (ya da kapaklı kavanozda çalkalanarak) köpürtülür, buz ve soğuk su ya da süt eklenir. Blender kullanılmaz. Yöntem id'si `mikser` olur; spec'teki `blender` buna göre değişti.
2. **Espresso ve Doppio:** Espresso tek shot olur: 9 g → ~18 g (1:2), 25–30 sn, tek shot sepeti. Doppio çift shot olur: 18 g → 36 g. Tarif kimliği (`espresso/makine`) değişmez. Sütlü ve tatlı içecekler çift shot ile yazılır.
3. **Moka pot suyu:** Oda sıcaklığında su, Bialetti'nin talimatı. İpucu: "Sıcak suyla başlarsan kahve daha az acı olur; alt hazneyi bezle tut." Mevcut Latte tarifinin Moka adımı buna göre düzeltilir.
4. **Americano:** Önce sıcak su, sonra espresso. İpucu: "Tersi de yaygındır; su önce konunca espressonun kreması korunur."

## 1. Ortak temeller

| Konu | Seçilen değer | Kaynak aralığı | Kaynak |
|---|---|---|---|
| Çift espresso (temel shot) | 18 g → ~36 g, 25–30 sn | 1:2 standart, uzmanlık kafelerinde 1:2–1:2,5. 20 sn altı iri öğütme, 35 sn üstü ince öğütme işareti. | thecoffeeratio.com, espressooutlet.com, brewculator.com |
| Espresso su sıcaklığı | Makinenin ayarı (90–96 °C) | 90–96 °C, bir hesaplayıcı 93 °C kullanıyor | downundercafe.com, brewculator.com |
| Süt sıcaklığı | 60–65 °C, 70 °C'yi geçme | 60–68 °C. 71 °C üstü dokuyu bozar. | tastingtable.com, zulaykitchen.com, completehomebarista.com |
| Köpürtücüsüz süt | Kapaklı kavanozun en fazla 1/3'ü süt, 30–60 sn çalkala, kapağı açık 30 sn mikrodalga | Aynı yöntem birçok kaynakta. Gerçek mikroköpük değil, hafif köpük verir. | tastingtable.com, tomsguide.com, completehomebarista.com |
| Kaşıkla ölçü | 1 düz yemek kaşığı öğütülmüş kahve ≈ 5 g | 5–6 g. Kahve ölçeği (2 yemek kaşığı) ≈ 10 g; standart bir ölçek yok. | ratiocoffee.com, brewcoffeehome.com |

**Mevcut tariflerde düzeltme:** Espresso ve French Press'teki "1 ölçü kaşığı yaklaşık 7 g" ipucu belirsiz. "Ölçü kaşığı"nın standart bir boyutu yok; kaynakların çoğu 10 g veriyor, 7 g ise tek bir aykırı kaynakta geçiyor. İpucu "1 düz yemek kaşığı yaklaşık 5 g" olarak değişir.

## 2. Sert & Yoğun

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Espresso | **Tek shot:** 9 g → ~18 g (1:2), 25–30 sn, tek shot sepeti, espresso fincanı | Tek shot 7–10 g → 14–20 g (~20–30 ml). Tek dozu çift sepette ya da çift verimle çekmek sulu ve acı shot verir. | kaffeemacher.de, clivecoffee.com, coffeeabout.com, papelespresso.com |
| Ristretto | 18 g → ~27 g (1:1,5), 20–25 sn, daha ince öğütme | 1:1–1:1,5 (espressooutlet.com, completehomebarista.com); süre 20–25 sn (thecoffeeratio.com), completehomebarista.com 15–20 sn der. Düzeltme 2026-11-15: süre espressooutlet'te yok, kaynağı thecoffeeratio. | thecoffeeratio.com, espressooutlet.com |
| Doppio | 18 g → 36 g (1:2), 25–30 sn | Çift shot espresso | thecoffeeratio.com |
| Lungo | 18 g → ~54 g (1:3), 30–40 sn, biraz daha iri öğütme | 1:2,5 / 1:3 / 1:4. Kaynakların en çok ayrıştığı içecek. | Lungo (Wikipedia), thecoffeeratio.com, espressooutlet.com |
| Americano | Çift espresso (~36 g) + 120–150 ml sıcak su (~1:3–1:4). Önce su, sonra espresso (kremayı korur). | 1:2–1:4. Sıra tartışmalı. Önce su konursa Avustralya'da "long black" denir. İkisi de kabul görür. | coffeebros.com, coffeegeek.com, beanbox.com, coffeeness.de |
| Türk Kahvesi | Kişi başı 1 fincan (~65–70 ml) **soğuk** su + 1 tepeleme tatlı kaşığı (~7 g) çok ince Türk kahvesi. Şeker: sade 0, az 1/2, orta 1, şekerli 2 çay kaşığı. Malzemeler ocaktan önce karıştırılır. Kısık ateşte, karıştırmadan pişirilir. Köpük kabarınca, kaynamadan alınır ve köpük fincana paylaştırılır. | Oran ~1:10. Orta şeker için 1 çay kaşığı ile 1,5 çay kaşığı arasında değerler var. | kahve.com, arzum.com.tr, haberturk.com, caferouge.com.tr, trendyol.com |

## 3. Sütlü & Yumuşak

Köpük kalınlığı ve süt miktarı şu sırayla artar: Espresso Macchiato < Cortado < Flat White < Cappuccino < Latte (methodicalcoffee.com ve diğerleri).

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Latte (mevcut) | Çift espresso + 180–200 ml süt (60–65 °C), ince köpük (~1 cm), 250–300 ml fincan | 1:3–1:5, 250–350 ml. Mevcut tarif (200 ml) aralıkta. | merakitech.com, regionscoffeesupply.com |
| Cappuccino | Çift espresso + ~120 ml süt, kalın ama pürüzsüz köpük (içeceğin ~1/3'ü), ~180 ml fincan | Kabaca 1/3 espresso, 1/3 süt, 1/3 köpük, ~180 ml | ticafew.ma, homegrounds.co, merakitech.com |
| Flat White | Çift espresso (ya da iki ristretto) + ~100–120 ml süt, çok ince ve parlak mikroköpük, 150–180 ml fincan | 1:2 espresso:süt, 150–180 ml | kitchenaid.com, azcoffeeshops.com, methodicalcoffee.com |
| Cortado | Çift espresso + eşit miktarda (~40–60 ml) ılık süt (54–60 °C), çok az köpük, ~120 ml bardak | ~1:1, ~120 ml; süt 54–60 °C (completehomebarista.com) | Cortado (Wikipedia), regionscoffeesupply.com, ticafew.ma, completehomebarista.com |
| Espresso Macchiato | Espresso + 1–2 tatlı kaşığı süt köpüğü ("lekelenmiş"), espresso fincanı | En küçük içecek. Kaynakların oranları ters yönde çelişiyor; ortak nokta "bir kaşık köpük". | homegrounds.co, majestycoffee.com |
| Latte Macchiato | Uzun cam bardakta önce ~200 ml köpürtülmüş süt (~65 °C). Biraz bekletilip espresso köpüğün ortasından yavaşça dökülür; katmanlar oluşur. | Süt 200–240 ml, espresso tek ya da çift. Süt espressodan sıcak olmalı ama çok değil. | arlafoods.co.uk, nespresso.com, completehomebarista.com |
| Moka ile sütlü ve tatlı içecekler | Çift shot espressonun yerine **~60 ml Moka kahvesi** (3 fincanlık potun yaklaşık yarısı). Süt, köpük ve şurup miktarları makine tarifindekiyle aynı kalır. | Tek bir yetkili dönüşüm yok. Moka "fincanı" ~50 ml. Moka kahvesi espresso yerine "2 oz (≈60 ml) shot" olarak kullanılıyor. Latte için ~1 ölçü Moka kahvesine 3 ölçü köpürtülmüş süt öneriliyor. Eklendi: 2026-11-12, Aşama 6 Görev 5. | copykat.com (2 oz moka shot), baristalife.co (moka pot size guide), completehomebarista.com (moka pot ratio) |

## 4. Tatlı

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Mocha | Çift espresso + 20 g bitter çikolata (ya da 2 yemek kaşığı ≈ 30 ml çikolata sosu) + 180–200 ml süt. Çikolata önce sıcak espressoda eritilir. | 15–20 g çikolata. Bitter çikolata zor erir, sos daha kolay. | bakerstable.net, everyday-delicious.com, homesandgardens.com, breville.com |
| Caramel Macchiato | Fincana 15–20 ml vanilya şurubu, üstüne ~180 ml köpürtülmüş süt. Espresso köpüğün içinden dökülür, üstüne karamel sos çizgileri. (Uygulamada katmanlar görünsün diye fincan yerine cam bardak kullanılır; Aşama 6 Görev 6.) | Çift shot, ~3/4 su bardağı süt, 1–3 çay kaşığı vanilya, 1–2 yemek kaşığı karamel | aspicyperspective.com, delonghi.com, feastandwest.com |
| Vanilla Latte | Fincana 15–20 ml vanilya şurubu + çift espresso + ~180 ml süt. Şurup en alta konur. | 15–30 ml şurup. Monin'in genel önerisi 15–20 ml. | monin.ca, Ocado (Monin), karkkainen.com (Monin) |
| Affogato | 1–2 top (~60–100 g) vanilyalı dondurma ya da gelato, üstüne sıcak çift espresso. Hemen servis edilir. | Gelato daha yoğun olduğu için daha iyi dayanır. Hazır kahve önerilmez. | manusmenu.com, loveandlemons.com, onceuponachef.com |
| Espresso Con Panna | Çift espresso + 1–2 yemek kaşığı çırpılmış krema, espresso fincanı | Kaynakların çoğu 1–2 yemek kaşığı diyor. Bir kaynak "espresso kadar" diyor (aykırı). | espressocoffeeguide.com, acouplecooks.com, tastingtable.com |
| Dalgona | 2 yemek kaşığı hazır kahve + 2 yemek kaşığı şeker + 2 yemek kaşığı kaynar su, mikserle 2–3 dk koyu köpük olana dek çırpılır. ~200 ml soğuk süt ve buzun üstüne kaşıkla konur. | 1:1:1 oranı tüm kaynaklarda aynı. Öğütülmüş kahveyle olmaz, hazır kahve şart. | hummingbirdhigh.com, vegrecipesofindia.com, cafedelites.com |

## 5. Soğuk

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Iced Americano | Buz dolu ~350 ml bardağa 120–180 ml soğuk su, üstüne çift espresso | 1:2–1:3 espresso:su; buz da ayrıca sulandırır | completehomebarista.com, hildaskitchenblog.com |
| Iced Latte | 350–400 ml bardağın yarısı ile 2/3'ü kadar buz, 150 ml soğuk süt, üstüne çift espresso | Çift shot + 150 ml süt (Smeg, The Coffee Locator) | smeg.com, thecoffeelocator.com |
| Iced Mocha | Çift espresso içinde 20–30 ml çikolata sosu eritilir. Çikolatalı espresso, buz ve 150 ml soğuk sütün üstüne dökülür (Iced Latte sırası). | Iced Latte ile Mocha'nın birleşimi. Doğrudan tek bir kaynağı yok, iki doğrulanmış tariften türetildi. | (Iced Latte ve Mocha satırlarının kaynakları) |
| Cold Brew | 60 g iri öğütülmüş kahve + 500 ml soğuk su (~1:8, doğrudan içilir), buzdolabında 12–16 saat. Süzülür, buzla servis edilir. | İçmeye hazır 1:8 (125 g/L; samplecoffee, brewculator); konsantre 1:4–1:8, sonra 1:1 sulandırılır; 12–24 saat (çoğu kişi için ~16 sa). İri, deniz tuzu gibi öğütme. Kaynaklar ayrışıyor (2026-11-15): uecoffeeroasters 1:8'i konsantre, içmeye hazır oranı 1:12–1:16 sayar; seçilen değer kaynaklı olduğu için kalır. SCA/UC Davis: buzdolabında 10–12 saatte demleme tamamlanır. | samplecoffee.com.au, uecoffeeroasters.com, brewculator.com, coffeestudies.com |
| Frappé | **Yunan frappé:** 2 çay kaşığı hazır kahve + şeker (sade 0, orta 2 çay kaşığı, şekerli 4 çay kaşığı) + 1 yemek kaşığı soğuk su, mikserle ya da kapaklı kavanozda 20–30 sn köpürtülür. Buz dolu bardağa alınır, ~150–200 ml soğuk su ya da süt eklenir. | Orijinal Yunan frappé'si 2 çay kaşığı hazır kahve, isteğe göre şeker ve 1 yemek kaşığı su ile yapılır. 20–30 sn çalkalanır ya da çırpılır, buz ve soğuk su ya da süt eklenir. Şeker dereceleri: sketos (şekersiz), metrios (kahve kadar şeker), glykos (iki kat). Blenderla buzlu içecek ise Frappuccino tarzı ayrı bir içecek. | sugarandsoul.co, leitesculinaria.com, thetakeout.com, mygreekdish.com |
| Soğuk sade içecekler, Moka ile | Iced Americano ve Espresso Tonic'te de çift shot yerine ~60 ml Moka kahvesi (§3 Moka satırı). Iced Americano: 60 ml kahve + 120 ml soğuk su (1:2, sıcak Americano Moka satırıyla aynı). Espresso Tonic: 120 g tonik + 60 ml kahve (2:1, kaynak aralığının alt sınırı). Eklendi: 2026-11-12, Aşama 6 Görev 7. | Değerler §3 Moka satırı, §6 Americano Moka satırı ve bu tablodaki aralıklardan türetildi. | (bağlı satırların kaynakları) |
| Espresso Tonic | Bardak buzla doldurulur, 120 g (≈120 ml; tonik suyla hemen hemen aynı yoğunlukta) tonik eklenir. Üstüne 35–40 g espresso yavaşça dökülür (katmanlı). Espresso soğutulursa tonik gazını daha iyi korur. | Tonik:espresso 2:1–3,4:1 (Hoffmann 120:35–40). Düzeltme 2026-11-15: "espresso soğutulursa" Hoffmann ve Methodical'da yok, kaynağı zestfulkitchen.com; Methodical espressoyu sıcak kullanır (kaynaklar ayrışıyor). | jameshoffmann.co.uk (Espresso Tonic Recipes), methodicalcoffee.com, zestfulkitchen.com |

## 6. Demleme

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| V60 | 15 g orta-ince kahve + 250 g su, 92–96 °C. Ön demleme (bloom) 30 g suyla 30–45 sn, ardından yavaş dökümler; toplam ~3:00–3:30. Kâğıt filtre önceden sıcak suyla ıslatılır. | Hoffmann 30 g/500 g, 95 °C, ~3:30. Tetsu Kasuya (Hario elçisi) 20 g/300 ml, 92 °C, iri, 4:6 yöntemi, 3:30. Hoffmann'ın oranı ~1:16,7. | hario-europe.com (Kasuya), unpacking.coffee, miapiccola.com |
| Chemex | 30 g orta-iri kahve + 500 g su, 94–96 °C. Ön demleme ~60–80 g, **30–45 sn** (Aşama 6 Görev 8'de eklendi; kaynaklar 30, 35 ve 45 sn veriyor, 45 sn Hoffmann'ın V60 yöntemiyle aynı; honestcoffeeguide.com, pilotcoffeeroasters.com), toplam 4–5 dk. Filtre ıslatılır, **kalın (üç katlı) tarafı ağız kısmına** gelir. | 1:16–1:17. Chemex'in kendi oranı daha zayıf (~1:21+). Filtre yönü üreticiden doğrulandı. | chemexcoffeemaker.com (filtre yönü), honestcoffeeguide.com (Hoffmann), cup-timer.com, driproast.com |
| French Press (mevcut) | 30 g iri kahve + 450 ml su (1:15), 93–96 °C, 4 dk, piston yavaşça | 1:15–1:16,7. Hoffmann yöntemi: 4 dk, kabuk kırılır, köpük alınır, 5–8 dk daha beklenir, piston yalnızca yüzeye indirilir. Mevcut tarif aralıkta. | imbibemagazine.com, honestcoffeeguide.com, pulled.coffee |
| AeroPress | **Üreticinin talimatı:** 1 tepeleme ölçek ya da 16–18 g orta öğütme kahve, 85 °C su, hazne üzerindeki "4" çizgisine kadar. ~3 sn hafifçe karıştırılır, 60 sn beklenir (orta-ince öğütmede 30 sn). Tıslama sesi gelene dek yavaş ve sabit bastırılır. | Bazı kaynaklar 80 °C ve 10 sn karıştırma diyor. Seçilen değer üreticinin sayfasından. | aeropress.com/pages/how-to-use |
| AeroPress porsiyonu | Tarif metni üreticinin talimatını kullanır ("4" çizgisine kadar = tek fincan). Porsiyon bilgisi (servingMl) yaklaşık **200 ml**. | Üretici "4" çizgisinin ml karşılığını vermiyor. Haznenin tamamı ~296 ml (10 oz). Yaygın tariflerde su ~200 ml. Eklendi: 2026-11-12, Aşama 6 Görev 8. | aeropress.com/instructions, help.aeropress.com (chamber capacity), honestcoffeeguide.com (basic AeroPress recipe) |
| Moka pot dozu (3 fincanlık) | **15 g** kahve (hazne düz dolu), su valf hizasına kadar (~150 ml), ~120–130 ml kahve verir. Moka yöntemli tüm tarifler 3 fincanlık moka pot varsayar. | 15–17 g, 130–150 ml su. Bialetti'nin 3 fincanlık için verdiği kapasite 130 ml. Mevcut Latte Moka tarifi (15 g / 150 ml) aralıkta. Eklendi: 2026-11-12, Aşama 6 Görev 4. | honestcoffeeguide.com (moka pot size guide), piccantino.com (Bialetti 3 cup spec), frenchpressandco.com |
| Americano, Moka ile | ~60 ml Moka kahvesi + 120 ml sıcak su (1:2). Önce su, sonra kahve (§0.4 ile aynı sıra). 3 fincanlık moka pot 2 fincana yeter. | Moka kahvesi espressodan sulu olduğu için kaynaklar 1:3 yerine 1:2 öneriyor (2 oz kahve + 4 oz su). Eklendi: 2026-11-12, Aşama 6 Görev 4. | copykat.com (Starbucks Americano), cafely.com (Americano brew guide) |
| Moka Pot | Alt hazneye su, emniyet valfinin hizasına kadar (geçmeden). Su oda sıcaklığında (§0.3). Kahve espressodan biraz iri öğütülür, hazne düz doldurulur, **bastırılmaz**. Kısık-orta ateş. Fokurdama başlayınca ocaktan alınır. | Bialetti: oda sıcaklığında su, kısık ateş, valfe kadar su. Kahve bastırılmaz (Bialetti makalesi ve kılavuzlar). Kaynak sıcaklığı konusunda ayrışıyor. | bialetti.com (How the Moka works), Bialetti kılavuzları (manuals.plus), chronic.ch |

## 7. Mevcut tariflerle karşılaştırma

- **Espresso:** Bugün 18 g → 36 g, yani çift shot. Kullanıcı kararıyla tek shota (9 g → ~18 g) çevrilir (§0.2).
- **French Press:** 30 g / 450 ml, 93–96 °C, 4 dk. Uyumlu.
- **Latte, makine:** 18 g, ~36 g espresso, 200 ml süt, 60–65 °C. Uyumlu.
- **Latte, Moka:** 15 g kahve, 150 ml su, adımda "sıcak su". Oda sıcaklığında suya çevrilir, sıcak su seçeneği ipucuna taşınır (§0.3). "Bastırmadan, düz" adımı Bialetti ile uyumlu.
- **Ölçü ipucu:** "1 ölçü kaşığı ≈ 7 g" yerine "1 düz yemek kaşığı ≈ 5 g" (§1).

## 8. Kaynak listesi

**Espresso ve oranlar**
- https://thecoffeeratio.com/blog/espresso-ratio-guide
- https://espressooutlet.com/blogs/news/espresso-brew-ratio-dose-yield-ristretto-lungo
- https://brewculator.com/espresso-ratio
- https://downundercafe.com/en/guide/espresso-drinks
- https://en.wikipedia.org/wiki/Lungo
- https://en.wikipedia.org/wiki/Coffee_extraction

**Americano**
- https://coffeebros.com/blogs/coffee/what-is-an-americano-definition-history-and-recipes
- https://www.coffeegeek.com/guides/americano
- https://beanbox.com/blog/how-to-make-an-americano
- https://www.coffeeness.de/en/americano-coffee/

**Türk kahvesi**
- https://www.kahve.com/blog/icerik/turk-kahvesi-nasil-yapilir
- https://www.arzum.com.tr/blog/icecek-hazirlama/turk-kahvesi-nasil-yapilir
- https://www.haberturk.com/kopuklu-turk-kahvesi-nasil-yapilir-orta-sekerli-turk-kahvesi-puf-noktalari-hts-2132017
- https://caferouge.com.tr/blog/turk-kahvesi-nasil-yapilir
- https://www.trendyol.com/s/bol-kopuklu-turk-kahvesi-nasil-yapilir-blog

**Sütlü içecekler**
- https://methodicalcoffee.com/blogs/coffee-culture/macchiato-vs-cortado-vs-flat-white-whats-the-difference
- https://majestycoffee.com/blogs/posts/cortado-vs-macchiato-vs-latte
- https://www.kitchenaid.com/countertop-appliances/pinch-of-help/flat-white-vs-latte
- https://en.wikipedia.org/wiki/Cortado
- https://www.merakitech.com/blogs/coffee-recipes/classic-espresso-drinks-explained-ratios-for-8-cafe-favorites
- https://www.homegrounds.co/cappuccino-vs-latte-vs-macchiato/
- https://ticafew.ma/en/blogs/news/macchiato-cortado-flat-white-latte-differences
- https://azcoffeeshops.com/coffee-guide/flat-white-vs-latte/
- https://regionscoffeesupply.com/learn/latte-vs-cappuccino/
- https://arlafoods.co.uk/recipes/latte-macchiato
- https://nespresso.com/uk/en/coffee-recipes/latte-macchiato-coffee-recipe
- https://completehomebarista.com/guides/how-to-make-a-latte-macchiato-milk-first-espresso-second/

**Süt**
- https://tastingtable.com/1787335/best-temperature-steamed-milk
- https://tastingtable.com/693057/how-to-froth-milk-mason-jar-microwave-food-hack
- https://www.tomsguide.com/how-to/5-ways-to-froth-milk-without-a-milk-frother
- https://completehomebarista.com/guides/how-to-froth-milk-without-steam-wand/
- https://www.zulaykitchen.com/blogs/kitchen-tips/how-to-froth-without-a-milk-frother

**Tatlılar**
- https://bakerstable.net/homemade-cafe-mocha
- https://everyday-delicious.com/caffe-mocha-recipe
- https://www.homesandgardens.com/life-design/how-to-make-a-mocha
- https://www.breville.com/en-us/blog/coffee-and-espresso/how-to-make-a-mocha-latte
- https://www.aspicyperspective.com/caramel-macchiato-recipe/
- https://www.delonghi.com/en-us/e/r/recipe-caramel-macchiato
- https://feastandwest.com/iced-caramel-macchiato/
- https://monin.ca/products/iced-vanilla-latte
- https://www.ocado.com/products/monin-vanilla-syrup-336597011
- https://www.karkkainen.com/en/monin-25cl-vanilla-syrup
- https://www.manusmenu.com/affogato-al-caffe
- https://loveandlemons.com/affogato-recipe/
- https://www.onceuponachef.com/recipes/affogato.html
- https://espressocoffeeguide.com/all-about-espresso/espresso-drink-recipes/espresso-con-panna
- https://www.acouplecooks.com/espresso-con-panna/
- https://www.tastingtable.com/1944659/espresso-con-panna-whipped-cream
- https://www.hummingbirdhigh.com/2020/04/dalgona-coffee.html
- https://www.vegrecipesofindia.com/whipped-coffee/
- https://cafedelites.com/dalgona-whipped-coffee/

**Soğuk içecekler**
- https://samplecoffee.com.au/brewguides/cold-brew-coffee
- https://www.uecoffeeroasters.com/blogs/articles/cold-brew-coffee-ratios
- https://brewculator.com/cold-brew-ratio
- https://coffeestudies.com/brew-methods/cold-brew-coffee-guide
- https://www.jameshoffmann.co.uk/weird-coffee-science/espresso-tonic-recipes
- https://methodicalcoffee.com/blogs/coffee-culture/the-perfect-at-home-espresso-tonic-recipe-with-variations
- https://www.smeg.com/au/cooking/iced-latte.html
- https://thecoffeelocator.com/guide/how-to-make-iced-latte/
- https://completehomebarista.com/guides/iced-americano-ratio/
- https://hildaskitchenblog.com/recipe/how-to-make-an-iced-americano/
- https://www.sugarandsoul.co/wprm_print/greek-frappe-coffee-recipe
- https://leitesculinaria.com/11838/recipes-greek-style-frappe.html
- https://thetakeout.com/greek-frappe-what-it-is-and-how-to-make-it-1843297148
- https://www.mygreekdish.com/recipe/greek-frappe-coffee-recipe-iced-coffee/print/255063

**Demleme**
- https://aeropress.com/pages/how-to-use
- https://www.chemexcoffeemaker.com/pages/how-to-brew-with-chemex
- https://www.hario-europe.com/blogs/hario-community/v60-ambassadors-tetsu-kasuya
- https://www.bialetti.com/it_en/inspiration/post/how-the-moka-works
- https://manuals.plus/asin/B08BPB5J8Z
- https://unpacking.coffee/recipes/28-james-hoffmanns-v60-ultimate-technique
- https://www.miapiccola.com/blog/hario-v60-brew-guide
- https://honestcoffeeguide.com/brew-recipes/james-hoffmann-chemex-recipe/
- https://www.cup-timer.com/en/blog/chemex-classic-method
- https://www.driproast.com/chemex-vs-v60/
- https://honestcoffeeguide.com/brew-recipes/james-hoffmann-french-press/
- https://imbibemagazine.com/?p=91280
- https://www.pulled.coffee/blog/french-press-coffee-ratio
- https://chronic.ch/en/blogs/learn/make-coffee-italian-moka-pot
- https://honestcoffeeguide.com/moka-pot-size-guide/
- https://www.piccantino.com/bialetti/moka-express-1?sai=12480
- https://frenchpressandco.com/ro-ro/blogs/coffee-blog/master-your-bialetti-moka-express-3-cup-for-the-perfect-brew
- https://copykat.com/starbucks-americano/
- https://cafely.com/blogs/coffee-brew-guide/americano
- https://baristalife.co/blogs/blog/moka-pot-size-guide
- https://aeropress.com/instructions
- https://honestcoffeeguide.com/brew-recipes/basic-aeropress-recipe/
- https://completehomebarista.com/faqs/brewing-methods/moka-pot/moka-pot-coffee-to-water-ratio/

**Tek shot espresso**
- https://kaffeemacher.de/en/blogs/kaffeewissen/double-espresso
- https://clivecoffee.com/blogs/learn/single-vs-double-espresso-shot-which-should-you-pull
- https://coffeeabout.com/single-vs-double-espresso
- https://www.papelespresso.com/?p=36027

**Ölçü**
- https://ratiocoffee.com/blogs/coffee-guides/that-coffee-scoop-you-re-using-it-s-lying-to-you
- https://www.brewcoffeehome.com/?p=6721

## 9. Doğrulanamayanlar ve sınırlar

- **Hoffmann'ın French press ve V60 tarifleri** doğrudan kaynağından (video açıklaması) okunamadı. Değerler, bunları aktaran sitelerden alındı. İkisi de seçilen değerin değil, aralığın kaynağı.
- **Hario'nun resmi V60 sayfası ve Chemex'in tarif sayfası** artık yok (404). V60 için Hario'nun kendi blogundaki elçi tarifi (Kasuya) kullanıldı. Chemex'ten yalnızca filtre yönü doğrulandı.
- **Iced Mocha'nın** doğrudan tek bir kaynağı yok. Iced Latte ve Mocha'nın doğrulanmış değerlerinden türetildi.

## 10. Yazım sırasında uyulacak kurallar

- Her tarifin her sayısal değeri bu belgedeki "seçilen değer" sütunundan gelir.
- Aralık veren yerlerde ipucuna "zevkine göre" ayarı yazılabilir. Yalnız ipucundaki aralık bu belgedeki aralığı aşamaz.
- Bağımsız denetimi yapan alt ajana bu belge verilir. Denetim, tarifteki her değerin belgedeki seçilen değere uyup uymadığını kontrol eder.

## 11. Kullanıcıya sorulan kararlar (yanıtlar §0'da)

1. **Frappé:** Orijinal Yunan frappé'si (hazır kahve çalkalanır) mı, blenderla buzlu içecek (Frappuccino tarzı) mı?
2. **Espresso ve Doppio:** Bugünkü Espresso tarifi zaten çift shot, yani Doppio ile aynı içecek. Espresso tek shot olsun mu?
3. **Moka pot suyu:** Oda sıcaklığında su (Bialetti) mı, ısıtıcıdan sıcak su (kahve rehberlerinde acılığı azaltmak için sık önerilir) mi?
4. **Americano sırası:** Önce su, sonra espresso (kremayı korur) mu, önce espresso mu?

## 12. Barista Yolu ders kartları (2026-11-15)

- **Bağlayıcılık:** Yol'daki her ders kartı iddiası bu bölümdeki kaynaklara dayanır. Kartta kaynak bağlantısı görünmez (kullanıcı kararı). Kartlardaki sayılar §1–§6'daki seçilen değerlerle aynıdır.
- **Araştırma:** Beş bölüm, her biri ayrı araştırmacı. Claude beş kilit iddiayı kaynağından ayrıca doğruladı:
  - Bialetti: valf hizası, oda sıcaklığında su, espressodan iri öğütme, kısık ateş, ~1,5 bar.
  - SCA/UC Davis: sıcak daldırma 20–30 dk'da, buzdolabında 10+ saatte dengeye ulaşır; cold brew daha az acı.
  - Perfect Daily Grind: SCA süt 55–65 °C, en çok 70 °C; tatlılık en iyi ~60 °C'de algılanır.
  - AeroPress: 85 °C, 3 sn karıştırma, 60 sn bekleme, hafif ve sabit basınç.
  - Chemex: filtre tortu ve yağı tutar, orta-iri öğütme, filtrenin üç katlı yanı ağza gelir.
- **Bölüm amacı:** SCA Brewing (oran, öğütme, sıcaklık, süre, karıştırma, filtre) ve Barista Skills (öğütücü → espresso → süt; "drink construction" orta seviyede) sıraları. Kaynaklar: lighthouse-coffee.com.my (SCA Brewing), open-exam-prep.com/practice/sca-brewing, urnex.com (Lingle/SCAA altı öge), royalny.com, business.ringtons.co.uk, justacoffee.ca (SCA Barista Skills). Bölüm içi sıralar pedagojik çıkarımdır, kaynaklı değildir.

| Durak | Beceri | Dayanan iddialar | Kaynaklar |
|---|---|---|---|
| French press | Oran, öğütme, süre | Daldırma en affedici yöntem; 1:15 aralıkta (1:15–1:17); ince öğütme telden geçer, çamurlu ve acı yapar, filtreyi tıkar; bastırdıktan sonra telvede bekleyen kahve demlenmeye devam eder, hemen aktarılır | 1zpresso.coffee (immersion), completehomebarista.com (FP bitter), honestcoffeeguide.com (FP grind), Bodum kılavuzu (yalnız alıntı) |
| Cold brew | Isı yerine zaman | Sıcak daldırma 20–30 dk, buzdolabı 10+ saatte dengeye ulaşır; daha az acı (tadım paneli); iri, deniz tuzu gibi öğütme; 12 saatten kısa sulu ve zayıf | sca.coffee (25/22, UC Davis), uecoffeeroasters.com |
| Türk kahvesi | Kısık ateş ve köpük | Pudra inceliği, soğuk su, bir kez karıştırma; en kısık ateş, karıştırmadan; köpük kabarınca kaynamadan alma; kaynatmak köpüğü bozar ve acılaştırır; ateşi açmak köpüğü söndürür | kahve.com, arzum.com.tr, perfectdailygrind.com (2015, yalnız incelik) |
| Moka pot | Isı kontrolü | Valfe kadar oda sıcaklığında su; espressodan iri, bastırmadan; ~1,5 bar; kısık ateş; fokurdamada alma; acılığın çoğu fazla ısıdan | bialetti.com (How the Moka works), completehomebarista.com (moka bitter), honestcoffeeguide.com (moka tips) |
| V60 | Ön demleme ve dairesel döküm | CO₂ eşit ıslanmayı engeller; ön demleme ~2× su, 30–45 sn; ortadan dışa dairesel döküm; tek büyük delik, döküş hızı tadı değiştirir; suyu kâğıda dökmeme (bypass) | Hario V60 kılavuzu, hario-europe.com, completehomebarista.com (bloom), coffeechronicler.com (zero-bypass) |
| Chemex | Kalın filtre, iri öğütme | Filtre üreticiye göre %20–30 kalın; yağ ve tortuyu tutar, berrak ve hafif gövde; orta-iri öğütme; ince öğütme akışı durdurur; üç katlı yan ağza, ağız hava yolu; 4–5 dk | chemexcoffeemaker.com (bonded filters, filter support, how to brew), baratza.com (Chemex guide) |
| AeroPress | Demle, sonra bastır | Ayıklamanın çoğu demlenirken olur; kâğıt filtre tortuyu tutar, French press gibi dolgun; 85 °C (koyu kavrumda 80 °C); 3 sn karıştırma, 60 sn bekleme; hafif ve sabit bastırma, tıslama; sert bastırmak tıkaç yapar | aeropress.com (science, how to use), help.aeropress.com (80/85 °C, hard to press) |
| Espresso | Shot'ı ayarlamak | Ortalama 1:2, en çok 25–30 sn; hızlı → ekşi, yavaş → acı; düzlük bastırma gücünden önemli; tek değişkeni değiştirme; 20 sn altı → daha ince öğütme | sca.coffee (25 Magazine 3), thecoffeeratio.com, kaffeemacher.ch (Mahlgrad), sevenmiles.com.au (tamping), espressooutlet.com |
| Ristretto | Oranı kısaltmak | Aynı dozdan az verim → yoğun, gövdeli, genelde tatlı ve az acı, notalar daha az belirgin; 1:1,5; biraz daha ince öğütme; Doppio (18 g → 36 g) ile karşılaştırma | home.lamarzoccousa.com (ratios), completehomebarista.com (espresso vs lungo vs ristretto), thecoffeeratio.com |
| Americano | Espressoyu suyla uzatmak | Önce su kremayı korur; tersi yaygın, tat tercihi; karıştırmadan içme | coffeegeek.com (Americano), sageappliances.com (long black vs americano) |
| Latte | Sütü ısıtmak, mikroköpük | SCA 55–65 °C, en çok 70 °C; tatlılık ~60 °C'de en iyi algılanır; havayı süt soğukken verme (~37 °C'den sonra kabarcık karışmaz); uç yüzeyde, sonra girdap; vurup döndürme; termometre yoksa sürahi tutulamayacak kadar ısınınca durma | perfectdailygrind.com (milk temp), completehomebarista.com (microfoam), coffeehero.com.au (milk texturing) |
| Cappuccino | Köpük miktarını artırmak | Köpük ~1/3; hava verme latte'de 2–3 sn, cappuccino'da 4–5 sn (+%40–50 hacim); kavanozda 30 sn hafif, 60 sn yoğun köpük | completehomebarista.com (microfoam, froth without wand), §3 Cappuccino satırı |
| Flat white | İnce, parlak mikroköpük | Latte köpüğü ~1 cm, flat white ~0,5 cm; ~150–180 ml; kahve daha belirgin; fazla hava küçük latte yapar | perfectdailygrind.com (flat white), completehomebarista.com (cortado vs flat white) |
| Cortado | Sütü ılıtmak, dengeyi kurmak | ~1:1 ılık süt, köpük katmanı yok, ~120 ml; espressonun sertliğini yumuşatır | completehomebarista.com (cortado vs flat white), Cortado (Wikipedia) |
| Mocha | Çikolatayı espressoda eritmek | Sıcak espresso çikolatanın üstüne alınır, topak kalmayana dek karıştırılır, sonra süt; kalıp çikolata ince doğranır; fazla çikolata içeceği sıcak çikolataya çevirir | completehomebarista.com (mocha), breville.com (mocha latte) |
| Caramel macchiato | Katman kurmak | Yoğun/soğuk sıvı alta, hafif/sıcak üste; damla damla döküm karışır, ince ve kesintisiz akış katman yapar; sıra şurup → süt/köpük → espresso → karamel; aşırı ısınan süt katmanı bulanıklaştırır | sciencedaily.com (Xue & Stone 2017), delonghi.com (caramel macchiato), completehomebarista.com (latte macchiato layers) |
| Iced latte | Buzun üstüne kurmak | Sıra buz → soğuk süt → espresso; sıcak espresso ilk değdiği buzu eritir, sulu ve sert yapar; büyük küp yavaş erir | thecoffeelocator.com, completehomebarista.com (iced latte) |
| Espresso tonic | Gazlı tabana kahve | Buz → tonik → espresso en son, yavaş (kaşık sırtı); hızlı döküm köpürtüp taşırır; tonik soğuk ve taze açılmış; soğumuş espresso daha az köpürtür | perfectdailygrind.com (espresso tonic), jameshoffmann.co.uk, methodicalcoffee.com, zestfulkitchen.com |

**Doğrulanamayan ve karta konmayanlar:** soğuk suyun köpüğü artırdığı; moka için 4–5 dk demleme süresi; CO₂'nin ekşilik verdiği; döküş hızının tadı hangi yönde değiştirdiği; laktozun ısıyla tatlandığı; tonik köpürme mekanizması; şurup ve süt yoğunluk değerleri; cold brew'un daha az asitli olduğu (kaynaklar çelişiyor; kart yalnız "daha az acı" der); Barista Hustle dersleri (ücretli).

**Tariflere eklenen küçük ipuçları (kullanıcı onayladı, 2026-11-15; tariflere işlendi):**
- `tampShot`: "sıkıca bastır" yerine "dümdüz bastır" (sevenmiles.com.au: 10/20/30 kg arasında fark yok, eğik bastırma kanallaşma yapar).
- Moka: ocaktan alınca alt hazneyi soğuk suyun altına tutmak demlemeyi durdurur (completehomebarista.com moka bitter, honestcoffeeguide.com moka tips).
- AeroPress: koyu kavrumda 80 °C (help.aeropress.com 80/85 °C).
- Cortado: süt 54–60 °C (completehomebarista.com cortado vs flat white).
- Cappuccino: "kalın, kuru köpük" yerine "kalın ama pürüzsüz köpük" ("kuru" kaynaklarda yalnızca "daha çok köpük" demek; iri kabarcıklı sert köpük hata sayılır — breville.com wet vs dry).

## 13. Kahve aromaları (katalog genişlemesi 3. aşama, 1. grup; 2026-12-10)

- **Kapsam:** aday listesi §3 (`katalog-genisleme-adaylar.md`). Aroma yalnızca tat katar; yapım şekli tabandaki tarifle aynıdır. Yöntem başına (makine, moka) aynı miktarlar kullanılır (§3 Moka satırı: şurup ve süt miktarları makine tarifindekiyle aynı kalır).
- **Durum:** kullanıcı onayladı (2026-12-10; onay sayfası https://claude.ai/artifact/SuLwjyNp5xSDrbDTxd3PGr). Kararlar: Bal ve Tarçın ayrı aroma (Bal'ın ipucu tarçını önerir); yoğunlaştırılmış sütlü aromanın adı iki dilde "Spanish Latte"; damla sakızı "1 tane (2 fincan için)" yazılır, "yarım tane" tabiri kullanılmaz; tek fincanda tozun yarısı kullanılır (ipucu).

| Tarif · aroma | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Latte · şuruplu (Vanilya, Karamel, Fındık) | Fincanın dibine 15–20 ml şurup, üstüne çift espresso, ~180 ml süt (Vanilla Latte satırı §4 ile aynı yapı) | Karamel: Monin 15 ml (12 oz), Crème Caramel 22 ml; perakende tarifleri 15 ml + çift espresso + 150–180 ml süt. Fındık: Monin bilgi föyü 20 ml + 150 ml süt; Ocado 15 ml; Sainsbury's 15–20 ml. | monin.us (caramel soy latte, crème caramel latte), stiritupmagazine.co.uk (caramel oat latte), Monin hazelnut info sheet (cdn.shopify.com), ocado.com, sainsburys.co.uk |
| Latte · Bal | Fincana 1 yemek kaşığı (~15 ml) bal, üstüne sıcak çift espresso, bal eriyene dek karıştır, ~180 ml süt. İsteğe göre üstüne bir tutam tarçın (Noto'nun Cafe Miel'i bal + tarçın). | 1–2 yemek kaşığı bal + 1–2 shot + ~180 ml süt; bal sıcak espressoda erir, soğukta dibe çöker. Monin 1 oz bal tatlandırıcısı + 2 shot. | aimeemars.com (honey latte), monin.us (honey latte), thecookierookie.com / champagne-tastes.com (bal–tarçın) |
| Latte · Tarçın | Fincana ¼ çay kaşığı toz tarçın ve isteğe göre şeker, üstüne sıcak çift espresso, karıştır, ~200 ml süt. İsteğe göre üstüne bir tutam tarçın. | ¼–½ çay kaşığı tarçın; şeker 1 yemek kaşığına kadar, zevke göre. Tarçın şekerle ya da espressoda karıştırılınca dağılır. Süt tabandaki gibi 200 ml (şurup yok). | rachelcooks.com (cinnamon latte), cornercoffeestore.com (cinnamon coffee) |
| Iced Latte · şuruplu (Vanilya, Karamel, Fındık) | 350–400 ml'lik bardağın dibine 15–20 ml şurup, sonra aynı bardağa buz, 150 ml soğuk süt, üstüne çift espresso. İçmeden önce karıştır. (İnceleme düzeltmesi: bardak ilk adımda anılır, buz adımı "Bardağı … buzla doldur" der.) | Nespresso: buz ve şurup bardağa, sonra kahve ve soğuk süt (10 ml). Monin buzlu latte 15–22 ml. | nespresso.com (iced caramel latte), monin.us (crème caramel iced latte) |
| Iced Latte · Yoğunlaştırılmış süt (Spanish Latte) | Bardağın dibine 2 yemek kaşığı (~30 ml) şekerli yoğunlaştırılmış süt, buz, ~120 ml soğuk süt, üstüne çift espresso; karıştır. | 1,5–2 yemek kaşığı (~30 ml) + 90–120 ml süt + çift espresso; aday listesinde Spanish Latte'nin güçlü kaynağı yalnızca buzlu. | gulfnews.com (Spanish latte), mygingergarlickitchen.com (iced Spanish latte), homegrounds.co |
| Cappuccino · şuruplu (Vanilya, Karamel, Fındık) | Fincana 15 ml şurup, üstüne çift espresso, karıştır; ~120 ml süt ve köpük. | Monin vanilla cappuccino: 15 ml şurup + 120 ml süt, şurup ve espresso fincanda karıştırılır, süt ayrı köpürtülür. Fındıklı cappuccino 15–30 ml; karamel için ayrı kaynak yok, aynı oran. | monin.ca (vanilla cappuccino), grizzly-bob (hazelnut cappuccino) |
| Mocha · Bitter | Tabandaki tarif (30 ml çikolata sosu, §4 Mocha satırı) | Monin'in çikolata sosu "Dark Chocolate". | §4 |
| Mocha · Beyaz çikolata (White Mocha) | Çikolata sosu yerine 30 ml (2 yemek kaşığı) beyaz çikolata sosu; yapım aynı. | Monin White Mocha 1 oz (~30 ml) + 2 shot; kopya tarifler 2 yemek kaşığı. | monin.ca (white mocha), copykat.com, berlyskitchen.com |
| Mocha · Nane | 30 ml çikolata sosu + 15 ml nane şurubu; yapım aynı. | Monin peppermint mocha: 30 ml koyu çikolata sosu + 15 ml nane şurubu + 2 shot. | monin.ca (peppermint mocha) |
| Iced Mocha · Bitter / Beyaz çikolata / Nane | Tabandaki gibi; beyaz çikolatada sos 30 ml, nanede 20–30 ml çikolata sosu + 15 ml nane şurubu. | Torani iced white mocha 2 yemek kaşığı sos + çift espresso; Iced Mocha zaten iki tariften türetilmişti (§9). | torani (iced white chocolate mocha), §5 Iced Mocha satırı |
| Türk kahvesi · Damla sakızlı | 1 tane damla sakızı (2 fincan için) havanda toz edilir; tek fincanda tozun yarısı kahve ve şekerle cezveye katılır, tabandaki gibi pişirilir. Adım metni: "Dövülmüş sakızın yarısını (1 fincan için), …" (inceleme düzeltmesi: ipucuyla çelişmesin). | Tek kaynak: 2 fincan için 1 parça dövülmüş damla sakızı. Sakız havana yapışırsa bir tutam şekerle dövülür (yemek.com muhallebi). | yemek.com (damla sakızlı Türk kahvesi, damla sakızlı muhallebi) |

**Tatlılık:** şuruplu, ballı, yoğunlaştırılmış sütlü ve beyaz çikolatalı aromalar kartta/Detay'da tatlılık 2 (Vanilla Latte ile aynı). Tarçın ve damla sakızı tatlılığı değiştirmez.

**Kaynak listesi (§13)**
- https://monin.us/products/caramel-soy-latte
- https://monin.us/products/creme-caramel-latte
- https://stiritupmagazine.co.uk/recipes/caramel-oat-latte/
- https://cdn.shopify.com/s/files/1/0275/8934/5379/files/HAZELNUT-SYRUP-INFO_SHEET-EXP-Screen.pdf
- https://www.ocado.com/products/monin-hazelnut-syrup/336598011
- https://sainsburys.co.uk/groceries/product/monin-hazelnut-syrup-250ml
- https://www.aimeemars.com/honey-latte/
- https://monin.us/products/honey-latte
- https://www.thecookierookie.com/iced-honey-cinnamon-lattes/
- https://champagne-tastes.com/honey-cinnamon-latte/
- https://www.rachelcooks.com/wprm_print/cinnamon-dolce-latte
- https://cornercoffeestore.com/how-to-make-cinnamon-coffee
- https://www.nespresso.com/pro/au/en/recipes/iced-coffee/iced-caramel-latte
- https://monin.us/products/creme-caramel-iced-latte
- https://gulfnews.com/food/cooking-cuisines/drink-it-like-the-spaniards---spanish-latte-1.1636634435802
- https://mygingergarlickitchen.com/iced-spanish-latte
- https://www.homegrounds.co/spanish-latte-recipe/
- https://monin.ca/products/vanilla-cappuccino
- https://grizzly-bob-manufacturing.odoo.com/en_GB/hazelnut-cappuccino
- https://monin.ca/products/white-mocha
- https://copykat.com/wprm_print/starbucks-iced-white-chocolate-mocha-copycat-recipe
- https://www.berlyskitchen.com/iced-white-chocolate-mocha/
- https://monin.ca/products/peppermint-mocha
- https://argo.webstaurantstore.com/documents/pdf/iced_white_chocolate_mocha___torani.pdf
- https://yemek.com/tarif/damla-sakizli-turk-kahvesi/
- https://yemek.com/tarif/damla-sakizli-muhallebi/

## 14. Yeni kahveler (katalog genişlemesi 3. aşama, 2. grup; 2026-12-10)

- **Kapsam:** aday listesi §1, K1–K7 (`katalog-genisleme-adaylar.md`). Moka yöntemlerinde §3 Moka kuralı geçerli: çift shot yerine ~60 ml moka kahvesi, süt/şurup/buz miktarları makine tarifindekiyle aynı.
- **Durum:** kullanıcı onayladı (2026-12-10; onay sayfası https://claude.ai/artifact/4H58KWGhCptpSrePAMtinB). Kararlar: shaker ve (Buzlu Cappuccino'da) süt köpürtücü isteğe bağlı, yoksa kapaklı kavanoz; Filtre Kahve 2 fincanlık; tencere öğe değil. **Kullanıcı kararı (2026-12-10):** K4 Sütlü Filtre Kahve ve K5 Japon Usulü Buzlu Filtre eklenmez (Türkiye'de az bilinir); satırları başvuru için duruyor. Eklenecekler K1, K2, K3, K6, K7.
- **Yeni öğeler:** ekipman `filtre-kahve-makinesi` (Filtre kahve makinesi / Drip coffee maker), `shaker` (Shaker; isteğe bağlı, yoksa kapaklı kavanoz); malzeme `esmer-seker` (Esmer şeker / Brown sugar). Tencere Mutfağım'a öğe olarak eklenmez (her mutfakta var sayılır; test kataloğundaki sıcak çikolata da böyle).

| Tarif | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| K1 Çalkalanmış Buzlu Espresso · makine | Çift espresso (18 g → ~36 g). Sıcak espressoda tatlandırıcı eritilir. Shaker'ın yarısı buz, üstüne espresso; kapak kapalı **30 sn** kuvvetle çalkalanır. Köpüğü ve buzuyla ~350 ml'lik bardağa dökülür, üstüne **~80 ml soğuk süt**. | Breville: soğutulmuş çift espresso, şeker/şurup, buz, ~45 sn çalkala, buzun üstüne servis, sonra süt. mybakingaddiction: 3 shot + 2 yemek kaşığı esmer şeker şurubu (şurup yoksa sıcak espressoda 1 yemek kaşığı esmer şeker), ~1,5 su bardağı buz, ~30 sn çalkala, uzun bardak, üstüne ⅓ su bardağı (~80 ml) süt. Starbucks grande: 3 shot + 4 pompa klasik şurup. Çalkalamak hızla soğutur ve köpük katmanı yapar. | breville.com (what is shaken espresso), mybakingaddiction.com (iced shaken espresso), tasteofhome.com / ohhowcivilized.com (Starbucks kopya) |
| K1 · aromalar | Klasik: sıcak espressoda **2 çay kaşığı şeker**. Esmer şeker: **2 çay kaşığı esmer şeker**. Vanilya: **15–20 ml vanilya şurubu** (§13 şurup aralığı). | 3 shota 1 yemek kaşığı (= 3 çay kaşığı) esmer şeker → çift shota 2 çay kaşığı (orantı). Şurup: grande 3 shota ~30 ml → çift shota ~20 ml; §13 aralığıyla aynı. | mybakingaddiction.com, Starbucks kopya tarifleri |
| K1 · moka | ~60 ml moka kahvesi; gerisi aynı. | §3 Moka satırı. | §3 |
| K2 Buzlu Blend Kahve · makine | Çift espresso; sıcakken tatlandırıcı eritilir, espresso **soğumaya bırakılır**. Blendere espresso, **~75 ml soğuk süt**, **6–8 buz küpü (~100 g)**; buz ufalanıp köpüklü, karla karışık bir kıvam alana dek çekilir; hemen servis. | Kahve:süt 4:1 (BBC 200 ml kahve + 50 ml süt) ile 1:2 (Ninja 100 ml espresso + 200 ml süt) arası; Williams-Sonoma kişi başı ~70 ml espresso + 30 ml süt + ~62 g buz. Seçilen ~1:2 (Ninja). BBC: "köpüklü, buz kar gibi ufalanana dek". Sıcak kahve buzu eritir (kaynaklar soğutulmuş kahve ister). Daha köpüklü için birkaç buz daha (AHA). | bbcgoodfoodme.com (coffee frappé), ninjakitchen.com.au (iced coffee frappé), williams-sonoma.com (frappé), recipes.heart.org (coffee frappé) |
| K2 · aromalar | Sade: isteğe göre **1–2 çay kaşığı şeker** (sıcak espressoda). Mocha: **30 ml çikolata sosu** (§4 Mocha). Karamel: **20 ml karamel şurubu**. Beyaz çikolata: **30 ml beyaz çikolata sosu** (§13). Sos/şurup blendere konur. | BBC 1–3 yemek kaşığı şurup, "azdan başla"; Ninja 1–2 yemek kaşığı karamel/akçaağaç şurubu. | bbcgoodfoodme.com, ninjakitchen.com.au, §4, §13 |
| K2 · moka | ~60 ml moka kahvesi (soğutulur), süt ve buz aynı. | §3 Moka satırı. | §3 |
| K3 Filtre Kahve | **40 g orta öğütülmüş kahve + 600 ml soğuk su (~1:15)**, 2 fincanlık. Kâğıt filtre isteğe göre sıcak suyla ıslatılır. Kahve filtreye konur, sepet hafifçe sallanarak düzlenir, makine çalıştırılır (~4 dk). Sürahi çalkalanıp servis edilir. | Verve: 600 g su / 40 g kahve, ~4 dk; 900/60; 1200/80 (≈1:15); soğuk su hazneye; filtre ıslatma isteğe bağlı; sepeti sallayıp düzle. Seattle Coffee Gear: ~1:16 (60 g/L), orta öğütme (kum dokusu), sürahiyi çalkala; ısıtıcı plakada ~yarım saatte acılaşır. Makinenin "fincan" çizgileri ~125–150 ml (Toast; Driftaway 4–6 oz) — tartmak daha doğru. | vervecoffee.com (auto drip), seattlecoffeegear.com (dial in drip), pos.toasttab.com, driftaway.coffee |
| K4 Sütlü Filtre Kahve (Café au Lait) | 2 fincanlık: **20 g orta öğütülmüş kahve + 300 ml su (1:15)** ile sert filtre kahve; **300 ml süt** tencerede kısık-orta ateşte karıştırarak, kenarlarda küçük kabarcıklar çıkana dek (**~80 °C**, kaynatmadan, köpürtmeden) ısıtılır. Her fincana **~150 ml kahve + ~150 ml süt (1:1)**; süt kahvenin üstüne. Yöntemler: filtre makinesi, French press (French press'te iri öğütme, 93–96 °C, 4 dk; §6 French press satırı). | completehomebarista: 1:1; 1:15 (20 g / 300 ml, 92–96 °C, 4 dk; French press, filtre ya da elle döküm; espresso değil); tam yağlı süt kaynatmadan "scald" 80–90 °C, 2–3 dk karıştırarak; köpük yok; geleneksel sıra süt kahvenin üstüne. Wikibooks: kısık-orta ateşte "scald". Başka bir kaynak 65–68 °C buharla ısıtılmış süt der (kaynaklar ayrışıyor; geleneksel yöntem seçildi). **Kullanıcı kararı bekliyor:** ~80 °C mi, uygulamanın genel süt değeri 60–65 °C mi. | completehomebarista.com (café au lait how-to), en.wikibooks.org (Café au lait), coffeegeek.com (café au lait) |
| K5 Japon Usulü Buzlu Filtre | V60: **20 g orta-ince kahve, 160 g buz (kabın içinde), 160 g 96 °C su (1:16 toplam; buz ve su yarı yarıya)**. Filtre buzlu kabın üstüne konmadan ıslatılır. Ön demleme **40 g suyla 30–45 sn**, sonra yavaş dairesel döküm 2:00–2:30'da biter, toplam ~3:00–3:30. Süzülünce kap çalkalanır, buzlu bardağa servis. | completehomebarista: 300 ml için 20 g / 160 g sıcak su / 160 g buz, 96 °C, V60'ta orta-ince, ön demleme kahvenin 2 katı su 30–45 sn, döküm 2:00–2:30'da biter, toplam 3:00–3:30, sonunda çalkala; ekşi → daha ince öğüt, zayıf → daha az buz. Oranlar 1:12–1:20 arası; buz payı %33–50 (Just One Cookbook ⅓, Balance %40, LAMILL 50 g/225 g buz/450 g su 1:13,5). Sayfa 20 g ve 30 g dozları arasında tutarsız; tek kişilik 20 g satırı seçildi. | completehomebarista.com (japanese iced coffee method), LAMILL brew guide, justonecookbook.com, balancecoffee.co.uk |
| K6 Buzlu Cappuccino · makine | Çift espresso. ~350 ml bardağın yarısı buz, espresso buzun üstüne. **120 ml soğuk süt** köpürtücüyle soğuk olarak **30–60 sn**, koyulaşıp hacmi artana dek köpürtülür, espressonun üstüne dökülür, köpük en üste. Köpürtücü isteğe bağlı: yoksa kapaklı kavanozda 30–60 sn çalkalanır (§1, ısıtmadan). | Starbucks at Home: shot soğutulur, buz, soğuk süt köpürtücünün soğuk ayarında köpürtülüp üste. Süt: Starbucks ⅓ su bardağı (1 shot), Food Network 90–120 ml (3 oz espresso), Nescafé ½ su bardağı (~120 ml) / 60 ml espresso. Seçilen 120 ml, sıcak Cappuccino ile aynı (§3). Zulay: soğuk (yağsız) süt 30–60 sn; A Couple Cooks: yağsız sütün yüksek proteini sıkı köpük verir. Buhar çubuğu sütü ısıtır, soğuk köpük için kullanılmaz. | athome.starbucks.com (iced cappuccino), foodnetwork.com (Caffe Driade), nescafe.com (iced cappuccino), zulaykitchen.com (cold foam), acouplecooks.com (cold foam) |
| K6 · aromalar | Sade, Vanilya, Karamel: bardağın dibine **15 ml şurup** (§13 Cappuccino satırı), sonra buz. | §13 şuruplu Cappuccino 15 ml. | §13 |
| K6 · moka | ~60 ml moka kahvesi buzun üstüne; süt ve köpük aynı. | §3 Moka satırı. | §3 |
| K7 Sütlü Türk Kahvesi | Su yerine **1 Türk kahvesi fincanı (~65–70 ml) soğuk süt** + **1 tepeleme tatlı kaşığı (~7 g)** Türk kahvesi + isteğe göre şeker (§2 şeker dereceleri). Ocaktan önce bir kez karıştırılır; **en kısık ateşte**, karıştırmadan; kenarlarda köpük kabarınca kaynatmadan alınır; köpük fincana, sonra kahve. | yemek.com: 1 tatlı kaşığı kahve + 1 kahve fincanı süt, kısık ateş, ocakta kaşık sokma, köpük kenarlarda kabarınca dök; şeker isteğe bağlı. listelist: 1 fincan süt + 1 tatlı kaşığı kahve; şekerli 1, orta ½ tatlı kaşığı; bir kez karıştır, kısık ateş. yemek.com (makine yazısı): süt sudan çabuk taşar ve yanar; şekeri biraz azalt. Kahve miktarı Türk kahvesi tabanıyla aynı tutuldu (7 g, §2). | yemek.com (sütlü kahve; kahve makinesinde Türk kahvesi), listelist.com (Türk kahvesi nasıl yapılır) |

**Porsiyon (kartta görünen `servingMl`; bağımsız inceleme, Claude'un kararı, kullanıcıya bildirildi):** kaynaklarda doğrudan yok, yukarıdaki seçilen değerlerden hesaplandı, mevcut tariflerin ölçüsüyle. Buzlu içeceklerde Iced Latte gibi bardaktaki içecek (buz dahil) yuvarlanır. Demlemede Chemex gibi demleme suyu yazılır.
- K1: ~36 g espresso + ~80 ml süt + çalkalanmış buz ve köpük → **200 ml**.
- K2: ~36 g espresso + ~75 ml süt + ~100 g buz, hepsi içeceğe karışır → **200 ml**.
- K3: 600 ml su, 2 fincan (Chemex'in 500'ü gibi toplam) → **600 ml**.
- K6: Iced Latte (300) ile aynı ölçek: espresso + 120 ml süt (köpükle hacmi artar) + buz → **300 ml**.
- K7: Türk kahvesi gibi 1 fincan → **70 ml**.

**Porsiyon araştırması (2026-12-16, kullanıcı isteği):** İncelenen kaynakların hiçbiri bitmiş içeceğin hacmini ml olarak vermiyor. Malzeme miktarları yukarıdaki hesaplarla uyumlu, değerler değişmedi.
- K1: Starbucks at Home'da 2 shot + 60 ml süt + 6–8 buz küpü. Bardak hacmi verilmiyor; Breville "uzun, büyük bardak" diyor. Bizim tarif 80 ml süt kullanıyor ve 350 ml'lik bardağa dökülüyor; 200 ml aralıkta. (athome.starbucks.com shaken espresso with milk, breville.com shaken espresso vs latte)
- K2: Williams-Sonoma frappé'si 2 kişilik: 140 ml espresso + 60 ml süt + 125 g buz. Bu, kişi başı ~160 ml eder. Bizim tarif daha sütlü (~36 g + 75 ml + ~100 g buz), 200 ml uygun. (williams-sonoma.com frappe)
- K3: Makinedeki "fincan" çizgisi genelde ~150 ml (bazı kaynaklar 180 ml diyor; SCA birincil belgesinde doğrulanamadı). 600 ml su makine çizgisiyle 4 "fincan" eder, kupa ölçüsüyle 2 fincan. Kullanıcı kararıyla (2026-12-16) açıklama "Tarif 2 kupalık" / "Makes 2 mugs" oldu. (homegrounds.co coffee cup sizes, drinktrade.com what is a cup of coffee)
- K6: Nespresso'nun Iced Cappuccino tarifi ~350 ml'lik uzun bardak ve 100–250 ml süt kullanıyor. Bizim 120 ml süt + espresso + buz, 350 ml bardakta 300 ml. (nespresso.com recipes 055ICE iced cappuccino)
- K7: Thermomix'in Sütlü Türk Kahvesi tarifi 2 porsiyona 130 g süt koyuyor, yani porsiyon başı ~65 g. Bu, bizim 65–70 ml ve 70 ml porsiyonumuzla örtüşüyor. (cookidoo.thermomix.com r814743, yemek.com sütlü kahve)

**Tatlılık ve etiketler (öneri):** K1 tatlılık 2 (her aroma tatlı); K2 Sade 1, diğer aromalar 2; K6 Sade 0, şuruplu 2; diğerleri 0. Etiketler: K1 soğuk + tatlı; K2 soğuk + sütlü + tatlı; K3 demleme; K4 sütlü + demleme; K5 soğuk + demleme; K6 soğuk + sütlü; K7 sütlü.

**Kaynak listesi (§14)**
- https://www.breville.com/us/en/blog/coffee-and-espresso/what-is-shaken-espresso.html
- https://www.mybakingaddiction.com/iced-shaken-espresso/
- https://tasteofhome.com/?p=1877702
- https://www.ohhowcivilized.com/starbucks-iced-shaken-espresso/
- https://www.bbcgoodfoodme.com/recipes/coffee-frappe/
- https://ninjakitchen.com.au/blogs/recipes/iced-coffee-frappe-recipe
- https://www.williams-sonoma.com/recipe/frappe.html
- https://recipes.heart.org/en/recipes/coffee-frappe
- https://www.vervecoffee.com/blogs/the-verve-blog/how-to-brew-at-home-auto-drip-coffee-maker
- https://www.seattlecoffeegear.com/blogs/learning-center/how-to-dial-in-drip-coffee-maker
- https://pos.toasttab.com/blog/on-the-line/how-much-coffee-per-cup
- https://driftaway.coffee/auto-drip/
- https://completehomebarista.com/guides/cafe-au-lait-how-to/
- https://en.wikibooks.org/wiki/Cookbook:Caf%C3%A9_au_lait
- https://www.coffeegeek.com/guides/cafeaulait/
- https://completehomebarista.com/guides/japanese-iced-coffee-method
- https://cdn.shopify.com/s/files/1/1507/4926/files/LAMILL_Brew_Guide_-_Japanese_Iced_Coffee.pdf
- https://www.justonecookbook.com/japanese-iced-coffee/
- https://balancecoffee.co.uk/blogs/blog/how-to-make-iced-coffee-japanese-style
- https://athome.starbucks.com/recipe/iced-cappuccino
- https://www.foodnetwork.com/recipes/iced-cappuccino-recipe-1942750
- https://www.nescafe.com/au/coffee-culture/knowledge/how-to-make-iced-cappuccino
- https://zulaykitchen.com/blogs/recipes/how-to-make-cold-foam-at-home
- https://www.acouplecooks.com/how-to-make-cold-foam
- https://yemek.com/tarif/sutlu-kahve/
- https://yemek.com/kahve-makinesinde-turk-kahvesi-nasil-yapilir/
- https://listelist.com/turk-kahvesi-nasil-yapilir

## 15. Diğer içecekler (katalog genişlemesi 3. aşama, 3. grup; 2026-12-18)

- **Kapsam:** aday listesi D1–D12 (`katalog-genisleme-adaylar.md`), kategori `diger`. Kahve yok.
- **Durum:** kullanıcı onayladı (2026-12-18; onay sayfası istenmedi, değerler doğrudan onaylandı). Ayrıntılı araştırma notları dört rapordan özetlendi: sütlü sıcaklar, matcha, blender, ferahlatıcılar.
- **Ortak kararlar (Claude, kullanıcıya bildirildi):** tencere, süzgeç, kase ve çırpma teli Mutfağım öğesi değil (her mutfakta var sayılır, §14 tencere kararı). Matcha çırpıcısı, narenciye sıkacağı, shaker, havan ve süt köpürtücü isteğe bağlı. Chai baharatlarının her biri ayrı öğe; tarçın çubuğu için mevcut `tarcin` öğesi kullanılır. Her meyve ayrı öğe (aroma eksiği doğru görünsün); orman meyvesi donmuş öğe. Süt kaynatılmaz (genel süt kuralı).
- **Etiket kararları (Claude, kullanıcıya bildirildi):** Buzlu Çay `meyveli` değil (taban siyah çay; aday listesinden sapma). Smoothie `sutlu` değil (süt yok, yoğurt az). Milkshake `meyveli` değil (özü dondurma; etiket tarif düzeyinde).
- **Yeni öğeler:** malzeme `yogurt`, `bitter-cikolata`, `sutlu-cikolata`, `beyaz-cikolata`, `matcha`, `siyah-cay`, `hibiskus` (Kurutulmuş hibiskus), `kakule`, `karanfil`, `karabiber`, `zencefil` (toz), `cilek`, `muz`, `mango`, `orman-meyvesi` (Donmuş orman meyvesi), `karpuz`, `limon`, `misket-limonu`, `meyve-suyu`, `seftali-nektari`, `maden-suyu` (Sade soda (maden suyu) / Sparkling water), `taze-nane`; ekipman `matcha-cirpicisi`, `narenciye-sikacagi`.

| Tarif | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| D1 Sıcak Çikolata · Bitter (taban) | **250 ml süt + 50 g ince doğranmış bitter çikolata (%54–70)**, isteğe göre **2 çay kaşığı şeker**. Süt tencerede kenarlarda küçük kabarcıklar çıkana dek ısıtılır, kaynatılmaz; ocaktan alınır, çikolata **~60 sn** çırpılarak eritilir (Claude'un seçimi); parça kalırsa kısık ateşte çırparak; çırpma teli ya da süt köpürtücüyle köpürtülür, kupaya. | Süt 180–250 ml/kupa. Yalnız çikolatalı tariflerde 50–60 g/250 ml (Countryfile 200 g/1 L = 50 g; Wellplated ≈59 g; yemek.com 100 g/500 ml). Kaynatmama ve çırpma bütün kaynaklarda ortak. | countryfile.com, yemek.com, loveandlemons.com, tastingtable.com, wellplated.com, hotelchocolat.com, foodnetwork.com |
| D1 · Sütlü | **50 g sütlü çikolata**, şeker yok. | yemek.com doğrudan değişim. **Zayıf:** yalnız yemek.com. | yemek.com |
| D1 · Beyaz çikolata | **60 g beyaz çikolata**, şeker yok; yalnız ocak dışında eritilir, ateşe geri konmaz. | Joy of Baking 90 g/360 ml → ~62 g/250 ml (hesap); beyaz çikolata kolay yanar. | joyofbaking.com (Hot White Chocolate), bbcgoodfoodme.com |
| D2 Buzlu Çikolata · Bitter (taban) | **40 g rendelenmiş bitter çikolata + 100 ml sıcak süt** (kaynatmadan) + isteğe göre 2 çay kaşığı şeker; eriyene dek çırpılır, **2 dk** dinlenir. Shaker'a buz, **100 ml soğuk süt** ve çikolatalı süt; **~10 sn** çalkalanır (Claude'un seçimi), buzlu bardağa. | Toplam süt 150–240 ml; çikolata 40–50 g (Chocolate University). Sıcak kısım Knoops 100 ml. "Çok sıcakken buza dökme, birkaç dk beklet" (Chocolate University). | knoops.com, chocolateuniversityonline.com, choc-affair.com, cadbury.co.uk |
| D2 · Beyaz çikolata | **40 g beyaz çikolata**, şeker yok. | **Zayıf:** ayrı tarif yok, ağırlıkça değişim. | choc-affair.com, joyofbaking.com |
| D3 Chai Latte | **200 ml su, 125 ml süt, 1 çay kaşığı siyah çay (ya da 1 poşet), 2 kakule, ¼ tarçın çubuğu, 1 karanfil, 2 tane karabiber, ¼ çay kaşığı toz zencefil, 2 çay kaşığı şeker.** Baharat havanda toz etmeden ezilir; çay ve suyla kısık ateşte çok hafif kaynatılır; süt ve şeker eklenip kaynatmadan ısıtılır; ocaktan alınıp **2 dk** demlenir, süzülür. | BBC Good Food ME 2 kişilik tarifin yarısı. Su:süt 2:1–1:2 arası. Uzun demleme acılaştırır, 5 dk'yı geçme (Food Network). | bbcgoodfoodme.com (masala chai), foodnetwork.com, olivemagazine.com, yemek.com, americastestkitchen.com |
| D4 Buzlu Chai Latte · Sade (taban) | Konsantre: D3 baharatları **150 ml suyla** kaynatılır, ocaktan alınır, **2 çay kaşığı çay** eklenip **5 dk** demlenir, süzülür, sıcakken 2 çay kaşığı şeker eritilir, soğutulur (buzdolabında ~20 dk). Buzlu bardağa **~120 ml konsantre + 120 ml soğuk süt** (1:1). | Smith Teamaker 2 poşet/120 ml, 5 dk, ~20 dk soğutma. Oran 1:2–2:1; ortadaki 1:1 (Oh How Civilized, Amoretti). Güçlü çay için süre değil çay artırılır. | smithtea.com, ohhowcivilized.com, amoretti.com, americastestkitchen.com, senchateabar.com |
| D4 · Vanilya | Şeker yerine bardağın dibine **15 ml vanilya şurubu**. | **Zayıf:** ml için doğrudan kaynak yok; §13 şurup aralığının alt ucu. | amoretti.com, twochimpscoffee.com, §13 |
| D5 Matcha Latte · Sade | **3 g (1,5 silme çay kaşığı) matcha** elenir; kaynar su bir fincana dökülerek **~80 °C**'ye indirilir, **100 ml** matchaya eklenir, **15 sn** M çizerek çırpılır; üstüne **100 ml ılık ya da köpürtülmüş süt** (60–65 °C). | Ippodo: 3 g / 100 ml 80 °C / 15 sn / 100 ml süt; uzun çırpma ve sıcak su acılaştırır. Süt ısısı Tezumi (65 °C). Ippodo oranı diğer tariflerden az sütlü; aday listesine uygun olarak korundu. | ippodotea.com, global.ippodo-tea.co.jp, tezumi.com, ohhowcivilized.com |
| D5 · Vanilya / Bal | Fincana **10 ml vanilya şurubu** ya da **2 çay kaşığı bal**, üstüne matcha, karıştır, sonra süt. | Torani 2 çay kaşığı/1 su bardağı süt; bal 1 çay kaşığı–1 yemek kaşığı. | torani.com, monin.us, acozykitchen.com, ohhowcivilized.com |
| D6 Buzlu Matcha Latte · Sade | Bardağa buz + **100 ml soğuk süt**; D5'teki gibi çırpılan matcha sütün üstüne yavaşça dökülür (katman); içmeden önce karıştırılır. | Ippodo buzlu tarif; sıra bütün kaynaklarda aynı. | ippodotea.com, tastingtable.com, loveandlemons.com, koro.com |
| D6 · Vanilya | Bardağın dibine **15 ml vanilya şurubu**. | Monin 15 ml. | monin.us |
| D6 · Çilek | Bardağın dibinde **4–5 çilek + 1 çay kaşığı şeker** çatalla ezilir; donmuş çilek çözülerek. | Love & Lemons 5 çilek + 1 çay kaşığı şeker. | loveandlemons.com, tastingtable.com |
| D6 · Mango | Yarım mango blenderda püre yapılır, bardağın dibine **3 yemek kaşığı (~45 ml)**; püre buzdolabında 4 gün durur. Tatlılık 1 (yalnız meyve şekeri; Claude'un yargısı). | Koro 2–3 yemek kaşığı; The Default Cook ½ mango, 4 gün. | koro.com, teakandthyme.com, thedefaultcook.com |
| D7 Milkshake · Vanilya (taban) | **240 ml (1 su bardağı, ~135 g) vanilyalı dondurma + 60 ml soğuk süt** (4:1). Dondurma **10–15 dk** yumuşatılır, bardak dondurucuda soğutulur; önce süt, sonra dondurma; yalnızca pürüzsüz olana dek çekilir; buz yok. | Food Network 4:1; Spend With Pennies 3:1, "fazla çekme". 1 cup dondurma = 135 g. | foodnetwork.com, spendwithpennies.com, nutritionvalue.org |
| D7 · Çikolata / Çilek / Muz | **20 ml çikolata sosu** / **~100 g çilek** / **1 küçük olgun muz**. | Spend With Pennies ~22 ml sos/porsiyon; çilek 70–115 g (Emeril, SWP); muz için SWP oranı (BBC ve HHH çok sütlü). | spendwithpennies.com, foodnetwork.com, bbcgoodfoodme.com, hungryhealthyhappy.com |
| D8 Smoothie · Çilek-muz (taban) | **130 g çilek (~7) + 1 küçük muz + 100 g yoğurt + 100 ml portakal ya da elma suyu.** Önce sıvı, sonra yoğurt ve meyve, donmuş meyve en üste; kısıktan yükseğe **~45 sn**; koyuysa bir yudum su. | BBC ME 1 küçük muz + 7 çilek; Vitamix 40–50 sn, önce sıvı (ATK aksini söyler; üretici ve çoğunluk seçildi). Yağsız yoğurt kumlu doku verir (ATK). | bbcgoodfoodme.com, vitamix.com, foodnetwork.com, jessicagavin.com, americastestkitchen.com, food.unl.edu |
| D8 · Orman meyvesi | **150 g donmuş orman meyvesi + 1 küçük muz + 100 g yoğurt + 100 ml elma suyu**, isteğe göre 1 çay kaşığı bal. | BBC ME 175 g; ATK porsiyon başı ~1 çay kaşığı bal. | bbcgoodfoodme.com, americastestkitchen.com |
| D8 · Mango | **130 g mango + 100 g yoğurt + 100 ml portakal suyu.** | UNL 1 cup mango (130 g). | food.unl.edu, jessicagavin.com, vitamix.com |
| D9 Frozen · Çilek (taban) | **250 g çilek** (yarısı tepside tek kat **4–6 sa** dondurulur) + **2 çay kaşığı limon suyu**, isteğe göre 1 çay kaşığı şeker; kısa kısa çekilir, karla karışık kıvamda durulur; dönmezse 1–2 yemek kaşığı su; buz yok. | USU 4–6 sa tepside; BBC ME yarısı donmuş; Food Faith Fitness 2 çay kaşığı limon; "fazla çekme" (3boysandadog). 250 g Claude'un seçimi (aralık ~145–290 g). | bbcgoodfoodme.com, extension.usu.edu, foodfaithfitness.com, 3boysandadog.com, jessicagavin.com |
| D9 · Mango / Orman meyvesi / Karpuz | Mango 250 g (tamamı donmuş olabilir), tatlılık 2. Orman meyvesi 250 g donmuş + 1 çay kaşığı bal (**zayıf, tek kaynak**). Karpuz 250 g çekirdeksiz, yarısı donmuş, **su eklenmez**, tatlı değilse 1 çay kaşığı bal; karpuz donmuş satılmaz, yaz aroması. | 3boysandadog, Vitamix (mango); Food Faith Fitness (berry); USU, BBC ME (karpuz). | 3boysandadog.com, vitamix.com, foodfaithfitness.com, extension.usu.edu |
| D10 Limonata · Sade | Şurup: **~100 g şeker + 120 ml su**, şeker eriyene dek **2–3 dk**, soğutulur; buzdolabında 1 hafta. Bardağa **40 ml limon suyu + 60 ml şurup + 150 ml soğuk su**, buz servis anında. | Once Upon a Chef sürahisinin bardak payı; Food Network 45 ml limon + 67 ml şurup. Saklama Love & Lemons 1 hafta. | onceuponachef.com, loveandlemons.com, foodnetwork.com |
| D10 · Çilek / Nane | **~60 g çilek** 150 ml suyla blenderda çekilip süzülür / **6 nane yaprağı** şurupla yırtmadan hafifçe ezilir. | Çilek 23–115 g/bardak (Love & Lemons, Smitten Kitchen), süzmek şart. Nane Food Network 4 yaprak; Williams-Sonoma ezilen nane acılaştırır. | loveandlemons.com, smittenkitchen.com, foodnetwork.com, williams-sonoma.com |
| D11 Alkolsüz Mojito | **1 misket limonunun suyu (~20 ml) + 8–10 nane yaprağı + 2 çay kaşığı şeker** bardakta hafifçe ezilir; kırık buz; naneyi yukarı taşıyarak karıştır; sade sodayla tamamla. | IBA Mojito (romsuz) 20 ml lime, 2 çay kaşığı şeker; BBC ME; Barschool 8–12 yaprak, fazla ezme acılaştırır. Soda miktarı kaynaklarda yok. | iba-world.com, bbcgoodfoodme.com, barschool.net, food.com |
| D12 Buzlu Çay · Sade (taban) | **2 poşet siyah çay + 150 ml ~90 °C su, 3 dk**; shaker'ın yarısı buz, üstüne sıcak çay ve **20 ml şeker şurubu** (D10 şurubu); **30 sn** çalkalanır; köpüğüyle bardağa. Ayrı soğutma adımı yok (çoğu kaynak sıcak çayı doğrudan buza döker). | Rare Tea 5 g/150 ml 85–90 °C; Oh How Civilized 2 poşet/120 ml, 3 dk; şurup 10–30 ml; çalkalama 15–30 sn (Stash, Té Company). | tecompanytea.com, rareteacompany.com, ohhowcivilized.com, stashteafoodservice.com, royalcupcoffee.com, arborteas.com |
| D12 · Şeftali / Limon / Hibiskus | Şeftali: şurup yerine **150 ml şeftali nektarı** (1:1), tatlılık 2. Limon: **30 ml limon suyu + 30 ml şurup**. Hibiskus: **2 çay kaşığı kurutulmuş hibiskus, kaynar su, 5 dk**, süzülür; hamilelikte doktora danışılır. | Oh How Civilized (peach 1:1, lemon ½ limon, hibiscus 5 dk). Rare Tea bitki çayında çift ölçü. **Shaker'lı şeftali ve limon tarifi bulunamadı;** oranlar sürahi tariflerinden. | ohhowcivilized.com, rareteacompany.com, onceuponachef.com |

**Porsiyon (`servingMl`; kaynaklarda bitmiş hacim yok, malzemeden hesap, §14 uygulaması):** D1 270, D2 300, D3 300, D4 300, D5 200, D6 300, D7 250, D8 300, D9 250, D10 350, D11 300, D12 300.

**Profil:** sertlik hepsinde 0. Tatlılık/sütlülük: D1 2/3, D2 2/3, D3 2/2, D4 2/2, D5 0/2, D6 0/2, D7 3/3, D8 1/1, D9 1/0, D10 2/0, D11 1/0, D12 1/0. Aroma tatlılığı: matcha vanilya ve bal 2, buzlu matcha vanilya ve çilek 2, mango 1; Buzlu Çay şeftali 2; Frozen mango 2.

**Etiketler:** D1 sütlü, tatlı; D2 sütlü, tatlı, soğuk; D3 sütlü, tatlı; D4 sütlü, tatlı, soğuk; D5 sütlü; D6 sütlü, soğuk; D7 sütlü, tatlı, soğuk; D8 soğuk, meyveli; D9 soğuk, meyveli; D10 soğuk, tatlı, meyveli; D11 soğuk, meyveli; D12 soğuk.

**Zayıf noktalar:** Sütlü çikolata gramajı (tek kaynak); buzlu beyaz çikolata; D4 ve D6 vanilya ml'si; Frozen orman meyvesi (tek kaynak); misket limonu verimi (IBA ölçüsü); çay poşeti ve hibiskus gramı; D1 çırpma 60 sn ve D2 çalkalama 10 sn Claude'un seçimi. Chai Latte ve Alkolsüz Mojito aromasız (kullanıcı, 2026-12-18: aroma araştırması yapılmadı).

**Kaynak listesi (§15)**
- https://joyofbaking.com/breakfast/HotWhiteChocolate.html
- https://www.countryfile.com/how-to/food-recipes/hot-chocolate
- https://www.loveandlemons.com/hot-chocolate/
- https://www.tastingtable.com/1456143/ultimate-hot-chocolate-recipe/
- https://www.wellplated.com/how-to-make-hot-chocolate/
- https://www.foodnetwork.com/recipes/articles/how-to-make-hot-chocolate
- https://www.hotelchocolat.com/uk/blog/chocolateknowledge/how-to-make-the-best-hot-chocolate.html
- https://yemek.com/tarif/sicak-cikolata/
- https://yemek.com/tarif/gercek-sicak-cikolata/
- https://yemek.com/tarif/pratik-sicak-cikolata/
- https://www.bbcgoodfoodme.com/recipes/white-hot-chocolate/
- https://www.americastestkitchen.com/how-tos/5712-how-to-fix-seized-chocolate
- https://knoops.com/pages/recipes/iced-chocolate
- https://www.chocolateuniversityonline.com/how-to-make-the-perfect-iced-chocolate-drink-at-home/
- https://www.choc-affair.com/news/iced-drinking-chocolate-the-summer-favourite-you-can-make-in-minutes/
- https://www.cadbury.co.uk/recipes/cadbury-iced-chocolate-430772/
- https://www.bbcgoodfoodme.com/recipes/masala-chai/
- https://www.foodnetwork.com/recipes/food-network-kitchen/masala-chai-13702128
- https://www.olivemagazine.com/recipes/cocktails-and-drinks/masala-chai/
- https://www.americastestkitchen.com/recipes/12608-masala-chai-concentrate
- https://yemek.com/tarif/chai-tea-latte/
- https://www.smithtea.com/blogs/recipes/iced-chai-latte
- https://www.ohhowcivilized.com/iced-chai-tea-latte/
- https://senchateabar.com/blogs/blog/iced-chai-tea-latte
- https://amoretti.com/blogs/recipes/iced-vanilla-chai-latte
- https://twochimpscoffee.com/recipes/vanilla-chai-latte-recipe/
- https://www.foodnetwork.com/how-to/articles/how-to-properly-steep-tea
- https://ippodotea.com/blogs/recipes-to-brew-japanese-tea/matcha-latte-recipe
- https://ippodotea.com/blogs/recipes-to-brew-japanese-tea/iced-matcha-latte
- https://ippodotea.com/blogs/ippodo-tea-blog/all-about-the-chasen
- https://global.ippodo-tea.co.jp/blogs/recipe/matcha-latte-1
- https://www.tezumi.com/blogs/tezumi-insights/a-better-matcha-latte-our-recipe
- https://www.ohhowcivilized.com/wprm_print/tea-sommeliers-matcha-latte-recipe
- https://www.acozykitchen.com/wprm_print/matcha-latte
- https://torani.com/iced-vanilla-matcha-latte.html
- https://monin.us/products/iced-vanilla-matcha
- https://www.loveandlemons.com/iced-strawberry-matcha-latte/
- https://www.tastingtable.com/2216689/iced-strawberry-matcha-latte-recipe/
- https://teakandthyme.com/wprm_print/mango-matcha-latte
- https://www.koro.com/ie/f/make-mango-latte-at-home
- https://thedefaultcook.com/mango-matcha-latte/
- https://www.foodnetwork.com/how-to/packages/food-network-essentials/how-to-make-a-milkshake
- https://www.spendwithpennies.com/how-to-make-a-milkshake/
- https://www.foodnetwork.com/recipes/fresh-strawberry-milkshakes-3644067
- https://www.bbcgoodfoodme.com/recipes/banana-milkshake/
- https://hungryhealthyhappy.com/easy-banana-milkshake/
- https://www.nutritionvalue.org/public_ingredient_83189.html
- https://www.bbcgoodfoodme.com/recipes/blueberry-smoothie-recipe/
- https://www.bbcgoodfoodme.com/recipes/strawberry-banana-almond-smoothie
- https://www.foodnetwork.com/how-to/packages/food-network-essentials/how-to-make-a-smoothie
- https://www.americastestkitchen.com/recipes/2298-very-berry-smoothie
- https://www.americastestkitchen.com/articles/7469-for-the-best-smoothies-the-order-of-ingredients-matters
- https://www.vitamix.com/ca/en_us/recipes/mango-smoothie-r000004156
- https://food.unl.edu/recipe/fresh-mango-shake
- https://www.jessicagavin.com/mango-smoothie/
- https://bbcgoodfoodme.com/recipes/watermelon-strawberry-slushie
- https://extension.usu.edu/createbetterhealth/blog/watermelonslushrecipe
- https://www.foodfaithfitness.com/slushie-recipe/
- https://3boysandadog.com/wprm_print/frozen-mango-slushy-recipe
- https://www.vitamix.com/ca/en_us/recipes/mango-lime-slushy-r000003768
- https://www.onceuponachef.com/recipes/lemonade.html
- https://loveandlemons.com/strawberry-lemonade/
- https://smittenkitchen.com/2023/05/easy-strawberry-lemonade/
- https://www.foodnetwork.com/recipes/julep-style-lemonade-recipe-2013961.amp
- https://www.williams-sonoma.com/m/recipe/sparkling-mint-lemonade-otg.amp.html
- https://www.bbcgoodfoodme.com/recipes/mojito-mocktail
- https://iba-world.com/iba-cocktail/mojito/
- https://barschool.net/blog/non-alcoholic-mojito-recipe
- https://tecompanytea.com/blogs/tea-atelier/shaken-tea
- https://rareteacompany.com/pages/how-to-make-the-perfect-iced-tea
- https://www.ohhowcivilized.com/starbucks-iced-black-tea-copycat/
- https://www.ohhowcivilized.com/lemon-iced-tea/
- https://www.ohhowcivilized.com/peach-iced-tea/
- https://www.ohhowcivilized.com/hibiscus-tea/
- https://www.stashteafoodservice.com/blogs/recipes/shaken-iced-tea
- https://royalcupcoffee.com/node/173
- https://www.arborteas.com/how-to-make-iced-tea/
- https://www.onceuponachef.com/recipes/hibiscus-iced-tea.html

## 16. Tezgâh Yolu ders kartları (2026-12-18)

- **Kapsam:** aday listesi §7 (4 bölüm, 10 durak) ve §8 (4 bölüm rozeti, yarısı, tamamı). Kart metinleri `docs/superpowers/tezgah-ders-kartlari.json`, `scripts/yol-dersleri.mjs` ile `src/content/path.ts`'e üretilir. Buzlu Çikolata ve Buzlu Chai durak değil (yeni beceri öğretmez).
- **Kural:** kartlardaki her iddia §14–§15'in kaynaklarından gelir; sayılar tariflerle aynıdır. Kartlarda kaynak bağlantısı görünmez.

| Durak | Kart iddiası | Kaynak (§15 listesinde) |
|---|---|---|
| Sıcak Çikolata | Süt kaynarsa çikolata ayrışır, taneli olur. Tablet çikolata ince doğranır, küçük parçalar eşit erir; damla çikolata zor erir, parça bırakır. Kenarlarda kabarcık görününce dur, ocaktan alıp çırp. | Love & Lemons; Hotel Chocolat; Tasting Table, Wellplated; yemek.com |
| Chai Latte | Baharat yağını çıkarmak için ezilir, toz edilmez. Kısık ateşte çok hafif kaynatma, süt kaynatılmadan, 2 dk demleme. Uzun demleme acılaştırır; güçlü chai için süre değil çay artırılır. | BBC Good Food ME (masala chai); Food Network (how to properly steep tea) |
| Matcha Latte | Matcha topaklanır, bu bozulma değildir; elemek topakları dağıtır ve çırpmayı kolaylaştırır. Kaynar su fincana dökülünce ~80 °C'ye iner. M çizerek 15 sn çırp; sıcak su ve uzun çırpma acılaştırır. | Ippodo (SSS, latte tarifi, All About the Chasen); ohhowcivilized |
| Buzlu Matcha Latte | Önce buz ve süt, matcha en üste; matcha sütün üstüne yavaşça dökülür (katman), içmeden önce karıştırılır. "Hızlı dökmek katmanı bozar" bu sıradan çıkarımdır (Claude). | Ippodo (iced matcha latte); Tasting Table; Love & Lemons; Koro |
| Milkshake | Hacimce 4:1 dondurma–süt; dondurma 10–15 dk yumuşatılır, akışkan olmaz; önce süt; yalnızca pürüzsüz olana dek; buz ve fazla çekme sulandırır. | Food Network (how to make a milkshake); Spend With Pennies |
| Smoothie | Koyuysa bir yudum su; önce sıvı, donmuş meyve üste, bıçak rahat döner; kısıktan yükseğe ~45 sn; buz tadı sulandırır, donmuş meyve kullanılır. | BBC Good Food ME; Vitamix; Food Network; Jessica Gavin; America's Test Kitchen |
| Frozen | Kıvam donmuş meyveden gelir, tat sulanmaz, kıvam kremamsı olur; meyvenin yarısı tepside 4–6 sa; kısa kısa çek; fazla çekmek kıvamı bozar. | Food Faith Fitness; USU Extension; BBC Good Food ME; 3boysandadog |
| Limonata | Şurup soğukta kolay karışır; şeker eriyene dek 2–3 dk; 40 ml limon + 60 ml şurup + 150 ml su; daha ekşi için limon; buz servis anında. | Once Upon a Chef (lemonade, hibiscus iced tea); Oh How Civilized (peach); Love & Lemons |
| Alkolsüz Mojito | Ezmenin amacı nanenin yağını çıkarmak; fazla ezilen yaprak acılaşır; kırık buz; naneyi dipten yukarı taşı; sodayla tamamla. | food.com (muddle herbs); Barschool; Williams-Sonoma; BBC Good Food ME |
| Buzlu Çay | Buz eriyip sulandırdığı için koyu demlenir, normalin yarısı kadar suyla; çalkalamak köpük verir ve hızla soğutur; 2 poşet / 150 ml / 3 dk; 30 sn çalkala; uzun demleme acılaştırır, süre değil çay artırılır. | Arbor Teas; Rare Tea; Té Company; Oh How Civilized; Breville (çalkalamak hızla soğutur, §14 K1) |

**Rozetler (Claude'un adları, aday listesi §8'deki yapıya göre):** Sıcak Tezgâh / Warm Counter, Matcha Ustası / Matcha Hand, Blender Ustası / Blender Hand, Ferahlatıcı / Refresher, Tezgâh Yolu'nun Yarısı / Halfway Down the Counter Path, Tezgâh Yolu Tamam / Counter Path Complete. Toplam rozet 27.
