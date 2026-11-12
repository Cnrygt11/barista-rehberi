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
| Ristretto | 18 g → ~27 g (1:1,5), 20–25 sn, daha ince öğütme | 1:1–1:1,5, 20–25 sn | thecoffeeratio.com, espressooutlet.com |
| Doppio | 18 g → 36 g (1:2), 25–30 sn | Çift shot espresso | thecoffeeratio.com |
| Lungo | 18 g → ~54 g (1:3), 30–40 sn, biraz daha iri öğütme | 1:2,5 / 1:3 / 1:4. Kaynakların en çok ayrıştığı içecek. | Lungo (Wikipedia), thecoffeeratio.com, espressooutlet.com |
| Americano | Çift espresso (~36 g) + 120–150 ml sıcak su (~1:3–1:4). Önce su, sonra espresso (kremayı korur). | 1:2–1:4. Sıra tartışmalı. Önce su konursa Avustralya'da "long black" denir. İkisi de kabul görür. | coffeebros.com, coffeegeek.com, beanbox.com, coffeeness.de |
| Türk Kahvesi | Kişi başı 1 fincan (~65–70 ml) **soğuk** su + 1 tepeleme tatlı kaşığı (~7 g) çok ince Türk kahvesi. Şeker: sade 0, az 1/2, orta 1, şekerli 2 çay kaşığı. Malzemeler ocaktan önce karıştırılır. Kısık ateşte, karıştırmadan pişirilir. Köpük kabarınca, kaynamadan alınır ve köpük fincana paylaştırılır. | Oran ~1:10. Orta şeker için 1 çay kaşığı ile 1,5 çay kaşığı arasında değerler var. | kahve.com, arzum.com.tr, haberturk.com, caferouge.com.tr, trendyol.com |

## 3. Sütlü & Yumuşak

Köpük kalınlığı ve süt miktarı şu sırayla artar: Espresso Macchiato < Cortado < Flat White < Cappuccino < Latte (methodicalcoffee.com ve diğerleri).

| Kahve | Seçilen değer | Kaynak aralığı ve not | Kaynak |
|---|---|---|---|
| Latte (mevcut) | Çift espresso + 180–200 ml süt (60–65 °C), ince köpük (~1 cm), 250–300 ml fincan | 1:3–1:5, 250–350 ml. Mevcut tarif (200 ml) aralıkta. | merakitech.com, regionscoffeesupply.com |
| Cappuccino | Çift espresso + ~120 ml süt, kalın ve kuru köpük (içeceğin ~1/3'ü), ~180 ml fincan | Kabaca 1/3 espresso, 1/3 süt, 1/3 köpük, ~180 ml | ticafew.ma, homegrounds.co, merakitech.com |
| Flat White | Çift espresso (ya da iki ristretto) + ~100–120 ml süt, çok ince ve parlak mikroköpük, 150–180 ml fincan | 1:2 espresso:süt, 150–180 ml | kitchenaid.com, azcoffeeshops.com, methodicalcoffee.com |
| Cortado | Çift espresso + eşit miktarda (~40–60 ml) ılık süt, çok az köpük, ~120 ml bardak | ~1:1, ~120 ml | Cortado (Wikipedia), regionscoffeesupply.com, ticafew.ma |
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
| Cold Brew | 60 g iri öğütülmüş kahve + 500 ml soğuk su (~1:8, doğrudan içilir), buzdolabında 12–16 saat. Süzülür, buzla servis edilir. | İçmeye hazır 1:8 (125 g/L); konsantre 1:4–1:8, sonra 1:1 sulandırılır; 12–24 saat (çoğu kişi için ~16 sa). İri, deniz tuzu gibi öğütme. | samplecoffee.com.au, uecoffeeroasters.com, brewculator.com, coffeestudies.com |
| Frappé | **Yunan frappé:** 2 çay kaşığı hazır kahve + şeker (sade 0, orta 2 çay kaşığı, şekerli 4 çay kaşığı) + 1 yemek kaşığı soğuk su, mikserle ya da kapaklı kavanozda 20–30 sn köpürtülür. Buz dolu bardağa alınır, ~150–200 ml soğuk su ya da süt eklenir. | Orijinal Yunan frappé'si 2 çay kaşığı hazır kahve, isteğe göre şeker ve 1 yemek kaşığı su ile yapılır. 20–30 sn çalkalanır ya da çırpılır, buz ve soğuk su ya da süt eklenir. Şeker dereceleri: sketos (şekersiz), metrios (kahve kadar şeker), glykos (iki kat). Blenderla buzlu içecek ise Frappuccino tarzı ayrı bir içecek. | sugarandsoul.co, leitesculinaria.com, thetakeout.com, mygreekdish.com |
| Soğuk sade içecekler, Moka ile | Iced Americano ve Espresso Tonic'te de çift shot yerine ~60 ml Moka kahvesi (§3 Moka satırı). Iced Americano: 60 ml kahve + 120 ml soğuk su (1:2, sıcak Americano Moka satırıyla aynı). Espresso Tonic: 120 g tonik + 60 ml kahve (2:1, kaynak aralığının alt sınırı). Eklendi: 2026-11-12, Aşama 6 Görev 7. | Değerler §3 Moka satırı, §6 Americano Moka satırı ve bu tablodaki aralıklardan türetildi. | (bağlı satırların kaynakları) |
| Espresso Tonic | Bardak buzla doldurulur, 120 g (≈120 ml; tonik suyla hemen hemen aynı yoğunlukta) tonik eklenir. Üstüne 35–40 g espresso yavaşça dökülür (katmanlı). Espresso soğutulursa tonik gazını daha iyi korur. | Tonik:espresso 2:1–3:1 | jameshoffmann.co.uk (Espresso Tonic Recipes), methodicalcoffee.com |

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
