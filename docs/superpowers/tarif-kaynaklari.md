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
