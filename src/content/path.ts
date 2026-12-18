// Bu dosya scripts/yol-dersleri.mjs ile docs/superpowers/yol-ders-kartlari.json ve tezgah-ders-kartlari.json'dan üretildi; elle düzenleme.
import type { LocalizedText } from "../i18n/lang";
import type { PathId } from "./types";

/** Ders kartı: yalnızca Barista Yolu'nda görünür (tarifin parçası değil). Kaynaklar: tarif-kaynaklari.md §12. */
export interface Lesson {
  skill: LocalizedText;
  why: LocalizedText;
  how: LocalizedText[];
  avoid: LocalizedText;
}

export interface PathStop {
  recipeId: string;
  lesson: Lesson;
}

export interface PathChapter {
  id: string;
  title: LocalizedText;
  /** Bölümün bütün kahveleri yapılınca kazanılan rozet (content/badges.ts). */
  badgeId: string;
  stops: PathStop[];
}

/** Barista Yolu'nun bir yolu: Kahve Yolu ya da Tezgâh Yolu (spec 2026-11-16 §7). */
export interface Path {
  id: PathId;
  title: LocalizedText;
  chapters: PathChapter[];
}

/**
 * Barista Yolu'nun yolları. Kahve Yolu: 5 bölüm, 18 durak (tasarım:
 * docs/superpowers/specs/2026-11-15-barista-yolu-design.md). Tezgâh Yolu: 4 bölüm, 10 durak
 * (katalog-genisleme-adaylar.md §7; kaynaklar tarif-kaynaklari.md §16).
 */
export const PATHS: readonly Path[] = [
  {
    id: "kahve",
    title: { tr: "Kahve Yolu", en: "Coffee Path" },
    chapters: [
      {
        id: "demleme",
        title: { tr: "Demlemenin temeli", en: "Brewing basics" },
        badgeId: "bolum-demleme",
        stops: [
          {
            recipeId: "french-press",
            lesson: {
              skill: { tr: "Oran, öğütme, süre", en: "Ratio, grind, time" },
              why: { tr: "French press'te kahve demleme boyunca suyun içinde bekler. Tadı üç şey belirler: oran, öğütme ve süre.", en: "In a French press the coffee sits in the water for the whole brew. Three things set the taste: ratio, grind and time." },
              how: [
                { tr: "Tartıyla ölç: 30 g kahveye 450 ml su (1:15).", en: "Weigh it: 30 g of coffee to 450 ml of water (1:15)." },
                { tr: "İri öğüt. İnce kahve telden geçer, filtreyi tıkar ve acılaşır.", en: "Grind coarse. Fine coffee slips through the mesh, clogs the filter and turns bitter." },
                { tr: "4 dakika beklet, pistonu yavaşça bastır ve kahveyi hemen başka bir kaba aktar. Telveyle bekleyen kahve demlenmeye devam eder.", en: "Steep for 4 minutes, press the plunger slowly and pour the coffee into another container right away. Coffee left on the grounds keeps brewing." },
              ],
              avoid: { tr: "Fazla ince öğütme. Piston zor iner, kahve çamurlu ve acı olur. Daha iri öğüt.", en: "Grinding too fine. The plunger is hard to push and the cup is muddy and bitter. Grind coarser." },
            },
          },
          {
            recipeId: "cold-brew",
            lesson: {
              skill: { tr: "Isı yerine zaman", en: "Time instead of heat" },
              why: { tr: "Cold brew, French press'teki daldırmanın soğuk suyla yapılanıdır. Soğuk su kahveyi çok yavaş çözer: sıcakta yarım saatte olan, buzdolabında 10 saatten uzun sürer. Sonuç daha az acı, daha yumuşak bir kahvedir.", en: "Cold brew is the French press's immersion done with cold water. Cold water dissolves coffee very slowly: what takes half an hour hot takes over 10 hours in the fridge. The result is less bitter and smoother." },
              how: [
                { tr: "Kahveyi iri, deniz tuzu gibi öğüt.", en: "Grind coarse, like sea salt." },
                { tr: "Karıştırıp kapağı kapat, buzdolabında 12–16 saat beklet.", en: "Stir, close the lid and leave it in the fridge for 12–16 hours." },
                { tr: "Süzdükten sonra buzla servis et. Bu tarif doğrudan içmek için ayarlı.", en: "Strain and serve over ice. This recipe is made to drink as is." },
              ],
              avoid: { tr: "Süreyi kısaltma. 12 saatten kısa demlenen kahve sulu ve zayıf olur. Akşam hazırla, sabah süz.", en: "Cutting the time short. Under 12 hours the brew is watery and weak. Set it up at night, strain it in the morning." },
            },
          },
          {
            recipeId: "turk-kahvesi",
            lesson: {
              skill: { tr: "Kısık ateş ve köpük", en: "Low heat and foam" },
              why: { tr: "Köpük, Türk kahvesinin en belirgin özelliğidir. Yavaş ısınma köpüğü oluşturur. Kaynatmak köpüğü bozar ve tadı acılaştırır.", en: "Foam is the defining feature of Turkish coffee. Slow heating builds it. Boiling breaks the foam and makes the coffee bitter." },
              how: [
                { tr: "Pudra inceliğinde kahve ve soğuk su kullan. Ocağa koymadan önce bir kez karıştır.", en: "Use powder-fine coffee and cold water. Stir once before it goes on the heat." },
                { tr: "En kısık ateşte, karıştırmadan pişir.", en: "Cook over the lowest heat, without stirring." },
                { tr: "Köpük kabarınca, taşmadan ve kaynamadan ocaktan al. Köpüğü fincanlara paylaştır.", en: "When the foam rises, take it off the heat before it spills over or boils. Share the foam between the cups." },
              ],
              avoid: { tr: "Ateşi açmak. Köpük çabuk söner. Ocağın küçük gözünde, en kısık ateşte pişir.", en: "Turning the heat up. The foam collapses quickly. Use the small burner on its lowest setting." },
            },
          },
          {
            recipeId: "moka-pot",
            lesson: {
              skill: { tr: "Isı kontrolü", en: "Heat control" },
              why: { tr: "Moka'da ısınan su buhar basıncıyla (yaklaşık 1,5 bar) kahvenin içinden yukarı itilir. Acı ve yanık tadın en sık nedeni fazla ısıdır.", en: "In a moka pot, heated water is pushed up through the coffee by steam pressure (about 1.5 bar). Too much heat is the most common cause of a bitter, burnt taste." },
              how: [
                { tr: "Alt hazneye valf hizasına kadar oda sıcaklığında su koy.", en: "Fill the bottom chamber with room-temperature water up to the valve." },
                { tr: "Kahve espressodan biraz iri olsun. Huniyi düz doldur, bastırma.", en: "Grind slightly coarser than espresso. Fill the funnel level and don't tamp." },
                { tr: "Kısık-orta ateşte demle. Fokurdama başlayınca hemen ocaktan al.", en: "Brew over low to medium heat. Take it off the heat as soon as it gurgles." },
              ],
              avoid: { tr: "Yüksek ateş. Kahve çok hızlı akar, acı ve yanık tadar. Ateşi kıs, ilk fokurdamada ocaktan al.", en: "High heat. The coffee rushes through and tastes bitter and burnt. Lower the heat and take the pot off at the first gurgle." },
            },
          },
        ],
      },
      {
        id: "elle",
        title: { tr: "Elle demleme", en: "Hand brewing" },
        badgeId: "bolum-elle",
        stops: [
          {
            recipeId: "v60",
            lesson: {
              skill: { tr: "Ön demleme ve dairesel döküm", en: "Bloom and circular pouring" },
              why: { tr: "Taze kahve suya ilk değdiğinde gaz bırakır; bu gaz suyun kahveyi eşit ıslatmasını engeller. V60'ın büyük tek deliği akışı kısıtlamaz, bu yüzden fincanı döküşün belirler.", en: "Fresh coffee releases gas when water first hits it, and that gas stops the water from wetting the grounds evenly. The V60's large single hole doesn't restrict flow, so your pour shapes the cup." },
              how: [
                { tr: "Kahveyi ancak ıslatacak kadar suyla (kahvenin ~2 katı) ıslat, 30–45 sn kabarmasını bekle.", en: "Wet the coffee with just enough water (about 2× its weight) and let it bloom for 30–45 s." },
                { tr: "Kalan suyu ortadan dışa doğru, yavaş ve dairesel dök.", en: "Pour the rest slowly in circles, from the centre outward." },
                { tr: "Döküş hızını sabit tut; hız değişirse tat da değişir.", en: "Keep your pour speed steady; changing it changes the taste." },
              ],
              avoid: { tr: "Suyu kenardaki kâğıda dökmek. Su kahveye uğramadan süzülür, kahve sulu olur. Akışı kahvenin üstünde tut.", en: "Pouring onto the bare paper. Water runs past the coffee and the cup tastes weak. Keep the stream on the coffee bed." },
            },
          },
          {
            recipeId: "chemex",
            lesson: {
              skill: { tr: "Kalın filtre, iri öğütme", en: "Thick filter, coarser grind" },
              why: { tr: "Chemex filtresi üreticiye göre çoğu filtreden %20–30 daha kalındır; yağı ve tortuyu tutar, fincan çok berrak ve hafif gövdeli olur. Kalın kâğıt suyu da yavaş geçirir.", en: "According to its maker, the Chemex filter is 20–30% thicker than most; it holds back oils and sediment for a very clean, light-bodied cup. The thick paper also lets water through slowly." },
              how: [
                { tr: "Filtrenin üç katlı yanını ağız kısmına koy; ağız hava yolu olarak açık kalmalı.", en: "Put the three-layer side of the filter toward the spout, which must stay open as an air channel." },
                { tr: "Orta-iri öğüt; ince kahve filtreyi tıkar.", en: "Use a medium-coarse grind; fine coffee clogs the filter." },
                { tr: "V60'taki ön demlemeyi ve dairesel dökümü uygula; demlemenin tamamı 4–5 dk sürer.", en: "Use the bloom and circular pour from the V60; the whole brew takes 4–5 min." },
              ],
              avoid: { tr: "Çok ince öğütmek. Süzülme yavaşlar ya da durur. Bir kademe iri öğüt.", en: "Grinding too fine. The flow slows or stalls. Go one step coarser." },
            },
          },
          {
            recipeId: "aeropress",
            lesson: {
              skill: { tr: "Demle, sonra bastır", en: "Steep, then press" },
              why: { tr: "AeroPress'te ayıklamanın çoğu kahve suda beklerken olur; piston havayı iterek demlemeyi bitirir, kâğıt filtre tortuyu tutar. Fincan French press gibi dolgun ama tortusuz olur.", en: "In an AeroPress most extraction happens while the coffee steeps; the plunger's air pressure finishes the brew and the paper filter catches the grit. The cup is full-bodied like a French press, but without sediment." },
              how: [
                { tr: "85 °C su kullan; üreticiye göre daha sıcak su acılık katar.", en: "Use 85 °C water; according to the maker, hotter water adds bitterness." },
                { tr: "3 sn hafifçe karıştır, sonra 60 sn bekle; karıştırmak ayıklamayı hızlandırır.", en: "Stir gently for 3 s, then wait 60 s; stirring speeds up extraction." },
                { tr: "Tıslama sesi gelene kadar hafif ve sabit bastır.", en: "Press gently and steadily until you hear a hiss." },
              ],
              avoid: { tr: "Sert bastırmak. Kahve sıkışıp tıkaç olur, piston zor iner. Hafifçe, kısa aralarla bastır; yine zorsa daha iri öğüt.", en: "Pressing hard. The grounds compact into a plug and the plunger sticks. Press gently in short steps; if it's still hard, grind coarser." },
            },
          },
        ],
      },
      {
        id: "espresso",
        title: { tr: "Espresso", en: "Espresso" },
        badgeId: "bolum-espresso",
        stops: [
          {
            recipeId: "espresso",
            lesson: {
              skill: { tr: "Shot'ı ayarlamak", en: "Dialing in a shot" },
              why: { tr: "Espressoda tadı akış süresi belirler. Aynı doz ve verimde hızlı akan shot ekşi ve sulu, yavaş akan shot acı olur.", en: "In espresso, flow time sets the taste. At the same dose and yield, a fast shot tastes sour and watery, a slow one bitter." },
              how: [
                { tr: "Oranı sabit tut: 9 g kahveden yaklaşık 18 g espresso (1:2).", en: "Fix the ratio: about 18 g of espresso from 9 g of coffee (1:2)." },
                { tr: "Kahveyi sepete düz yay, dümdüz bastır, her seferinde aynı şekilde yap. Düzlük, bastırma gücünden önemlidir.", en: "Spread the coffee evenly in the basket and tamp it level, the same way every time. Level matters more than force." },
                { tr: "Süreyi ölç, hedef 25–30 saniye. Hızlı akıyorsa daha ince, yavaş akıyorsa daha iri öğüt. Her denemede yalnızca bir şeyi değiştir.", en: "Time it, aiming for 25–30 seconds. If it runs fast, grind finer; if slow, coarser. Change only one thing per try." },
              ],
              avoid: { tr: "Shot 20 saniyeden kısa sürüyor ve ekşi: öğütme fazla iri, daha ince öğüt. Değirmenin yoksa espresso için öğütülmüş kahve kullan; filtre öğütümü fazla iridir.", en: "Shot under 20 seconds and sour: the grind is too coarse, grind finer. No grinder? Use coffee ground for espresso; a filter grind is too coarse." },
            },
          },
          {
            recipeId: "ristretto",
            lesson: {
              skill: { tr: "Oranı kısaltmak", en: "Shortening the ratio" },
              why: { tr: "Aynı dozdan daha az espresso almak daha yoğun ve gövdeli bir shot verir. Genellikle daha tatlı ve daha az acıdır, ama tat notaları daha az belirgin olabilir.", en: "Taking less espresso from the same dose gives a more concentrated, fuller-bodied shot. It is usually sweeter and less bitter, though flavour notes can be less distinct." },
              how: [
                { tr: "Dozu değiştirme (18 g, çift sepet), yalnızca verimi kısalt: yaklaşık 27 g (1:1,5).", en: "Keep the dose (18 g, double basket) and shorten only the yield: about 27 g (1:1.5)." },
                { tr: "Biraz daha ince öğüt; hedef 20–25 saniye.", en: "Grind slightly finer; aim for 20–25 seconds." },
                { tr: "Doppio'yla (aynı 18 g dozdan 36 g) karşılaştır; gövde ve tatlılık farkına dikkat et.", en: "Compare it with a Doppio (36 g from the same 18 g dose); notice the body and sweetness." },
              ],
              avoid: { tr: "Öğütmeyi değiştirmeden shot'ı erken kesmek. Shot çok kısa sürer, ekşi ve az demlenmiş olur. Daha ince öğüt.", en: "Cutting the shot early without changing the grind. It runs too short and tastes sour and under-extracted. Grind finer." },
            },
          },
          {
            recipeId: "americano",
            lesson: {
              skill: { tr: "Espressoyu suyla uzatmak", en: "Lengthening espresso with water" },
              why: { tr: "Sıcak su espressonun yoğunluğunu düşürür ve uzun içimli bir fincan verir. Suyun miktarı fincanın gücünü, sırası da kremanın kalıp kalmayacağını belirler.", en: "Hot water lowers the espresso's concentration and gives a long cup. How much water you use sets the strength; the order decides whether the crema survives." },
              how: [
                { tr: "Önce fincana sıcak suyu koy: makinede 120–150 ml, moka'da 120 ml.", en: "Put the hot water in the cup first: 120–150 ml with a machine, 120 ml with a moka pot." },
                { tr: "Espressoyu ya da moka kahvesini suyun üstüne al. Makinede krema üstte bütün kalır.", en: "Pull the espresso, or pour the moka coffee, over the water. With a machine the crema stays whole on top." },
                { tr: "Kremayı korumak için karıştırmadan iç.", en: "Drink it without stirring to keep the crema." },
              ],
              avoid: { tr: "Suyu espressonun üstüne dökmek. Krema dağılır. Kremayı istiyorsan önce suyu koy; tersi de yaygındır, bir tat tercihidir.", en: "Pouring water onto the espresso. The crema breaks up. If you want the crema, water goes first; the reverse is also common and a matter of taste." },
            },
          },
        ],
      },
      {
        id: "sut",
        title: { tr: "Süt dokusu", en: "Milk texture" },
        badgeId: "bolum-sut",
        stops: [
          {
            recipeId: "latte",
            lesson: {
              skill: { tr: "Sütü ısıtmak, mikroköpük", en: "Heating milk and microfoam" },
              why: { tr: "Süt 60–65 °C'de tatlı ve dengeli tadar; tatlılık en iyi 60 °C civarında algılanır. İnce köpük kahveyle karışıp içeceği kadifemsi yapar.", en: "Milk tastes sweet and balanced at 60–65 °C; sweetness is perceived best around 60 °C. Fine foam blends with the coffee and makes the drink velvety." },
              how: [
                { tr: "Soğuk sütle başla, havayı süt hâlâ soğukken ver: buhar çubuğunun ucu yüzeyde, kısa \"çıt çıt\" sesiyle. Kavanozdaysan çalkalayarak.", en: "Start with cold milk and add air while it is still cold: wand tip at the surface, a short \"tch-tch\" sound. With a jar, add air by shaking." },
                { tr: "Buhar çubuğundaysan ucu biraz daldır, sütü girdap gibi döndürerek ısıt. Kabarcıklar incelir, yüzey parlar.", en: "With a steam wand, sink the tip slightly and spin the milk in a whirlpool as it heats. Bubbles get finer and the surface turns glossy." },
                { tr: "60–65 °C'de dur. Dökmeden önce sürahiyi tezgâha hafifçe vur ve döndür.", en: "Stop at 60–65 °C. Before pouring, tap the pitcher gently on the counter and swirl it." },
              ],
              avoid: { tr: "70 °C'yi geçmek. Süt yanık ve yavan tadar. Termometren yoksa sürahi elle tutulamayacak kadar ısınınca dur.", en: "Going past 70 °C. The milk tastes burnt and flat. With no thermometer, stop when the pitcher is too hot to hold." },
            },
          },
          {
            recipeId: "cappuccino",
            lesson: {
              skill: { tr: "Köpük miktarını artırmak", en: "Building more foam" },
              why: { tr: "Cappuccino'yu latte'den ayıran köpüktür: içeceğin yaklaşık üçte biri köpüktür. Süt daha az olduğu için kahve daha belirgindir.", en: "Foam is what sets a cappuccino apart from a latte: about a third of the drink is foam. With less milk, the coffee comes through more." },
              how: [
                { tr: "Hava verme süresini uzat: latte'de 2–3 sn, cappuccino'da 4–5 sn. Süt hacmi yaklaşık %40–50 artar.", en: "Add air for longer: 2–3 s for a latte, 4–5 s for a cappuccino. The milk grows by about 40–50%." },
                { tr: "Kavanozda daha uzun çalkala: 30 sn hafif köpük, 60 sn yoğun köpük verir.", en: "With a jar, shake for longer: 30 s gives light foam, 60 s gives dense foam." },
                { tr: "Sonra yine 60–65 °C'ye kadar ısıt.", en: "Then heat to 60–65 °C as before." },
              ],
              avoid: { tr: "Havayı geç vermek. Büyük kabarcıklar sütle karışmaz. Havayı süt vücut ısısına gelmeden bitir.", en: "Adding air too late. Big bubbles won't blend into the milk. Finish adding air before the milk reaches body temperature." },
            },
          },
          {
            recipeId: "flat-white",
            lesson: {
              skill: { tr: "İnce, parlak mikroköpük", en: "Thin, glossy microfoam" },
              why: { tr: "Az süt ve çok ince köpük kahvenin tadını öne çıkarır. Flat white latte'den küçüktür, kahvesi daha belirgindir.", en: "Less milk and a very thin foam put the coffee's flavour forward. A flat white is smaller than a latte and tastes more of coffee." },
              how: [
                { tr: "Havayı latte'den de kısa ver; kavanozdaysan kısa çalkala. Köpük latte'dekinden ince olmalı.", en: "Add air for even less time than for a latte; with a jar, shake briefly. The foam should be thinner than a latte's." },
                { tr: "Sütü 60–65 °C'ye ısıt. Yüzey parlak olmalı, kabarcık görünmemeli.", en: "Heat the milk to 60–65 °C. The surface should be glossy, with no visible bubbles." },
                { tr: "150–180 ml'lik fincanı kenarına kadar doldur.", en: "Fill a 150–180 ml cup to the rim." },
              ],
              avoid: { tr: "Fazla hava. İçecek küçük bir latte'ye döner. Hava vermeyi çok kısa tut.", en: "Too much air. The drink becomes a small latte. Keep the air phase very short." },
            },
          },
          {
            recipeId: "cortado",
            lesson: {
              skill: { tr: "Sütü ılıtmak, dengeyi kurmak", en: "Warming milk, keeping balance" },
              why: { tr: "Az ve ılık süt espressonun sertliğini yumuşatır ama kahvenin tadını örtmez.", en: "A little warm milk softens the espresso's sharpness without hiding the coffee." },
              how: [
                { tr: "Espressoyla yaklaşık eşit miktarda (40–60 ml) süt kullan.", en: "Use roughly as much milk as espresso (40–60 ml)." },
                { tr: "Sütü yalnızca ılıt. Neredeyse hiç hava verme; üstte köpük katmanı olmamalı.", en: "Only warm the milk. Add almost no air; there should be no foam layer on top." },
                { tr: "Küçük bir bardakta (~120 ml) servis et.", en: "Serve in a small glass (~120 ml)." },
              ],
              avoid: { tr: "Sütü köpürtmek ya da fazla ısıtmak. İçecek küçük bir flat white'a döner, kahvenin tadı geri çekilir. Sütü ılık tut, hava verme.", en: "Frothing or overheating the milk. It turns into a small flat white and the coffee recedes. Keep the milk warm and skip the air." },
            },
          },
        ],
      },
      {
        id: "birlestirme",
        title: { tr: "Birleştirme", en: "Building drinks" },
        badgeId: "bolum-birlestirme",
        stops: [
          {
            recipeId: "mocha",
            lesson: {
              skill: { tr: "Çikolatayı espressoda eritmek", en: "Melting chocolate into espresso" },
              why: { tr: "Çikolata ısıyla çözünür. Sıcak espressoda eritilen çikolata süte pürüzsüzce karışır, fincanda topak kalmaz.", en: "Chocolate needs heat to dissolve. Melted into hot espresso, it blends smoothly into the milk with no lumps." },
              how: [
                { tr: "Sosu fincana koy, espressoyu doğrudan üstüne al.", en: "Put the sauce in the cup and pull the espresso straight onto it." },
                { tr: "Sütü eklemeden önce, iz ya da topak kalmayana dek karıştır.", en: "Stir until no streaks or lumps remain, before adding milk." },
                { tr: "Kalıp çikolata kullanıyorsan ince doğra, daha hızlı erir.", en: "Using a bar? Chop it finely so it melts faster." },
              ],
              avoid: { tr: "Fazla çikolata koymak. Kahvenin tadı kaybolur, içecek sıcak çikolataya döner. Tarifteki miktarla başla, sonra zevkine göre ayarla.", en: "Too much chocolate. It hides the coffee and the drink turns into hot chocolate. Start with the recipe amount and adjust to taste." },
            },
          },
          {
            recipeId: "caramel-macchiato",
            lesson: {
              skill: { tr: "Katman kurmak", en: "Building layers" },
              why: { tr: "Yoğun ve soğuk sıvılar dibe çöker, hafif ve sıcak olanlar yükselir. Doğru sırayla eklenen malzemeler bu yüzden bir süre karışmadan üst üste durur.", en: "Denser, cooler liquids sink and lighter, hotter ones rise. Added in the right order, the parts stay stacked for a while instead of mixing." },
              how: [
                { tr: "Sıra: dibe şurup, üstüne süt ve köpük, sonra espresso, en üste karamel.", en: "Order: syrup at the bottom, then milk and foam, then espresso, caramel on top." },
                { tr: "Espressoyu köpüğün ortasından, ince ama kesintisiz bir akışla dök.", en: "Pour the espresso through the centre of the foam in a thin, steady stream." },
                { tr: "Sütü 65 °C'nin üstüne ısıtma; aşırı ısınan süt katmanları bulanıklaştırır.", en: "Don't heat the milk past 65 °C; overheated milk blurs the layers." },
              ],
              avoid: { tr: "Espressoyu damla damla ya da kenardan dökmek. Katmanlar birbirine karışır. Ortadan, tek bir akışla dök.", en: "Trickling the espresso in or pouring at the edge. The layers blend. Pour through the centre in one stream." },
            },
          },
          {
            recipeId: "iced-latte",
            lesson: {
              skill: { tr: "Buzun üstüne kurmak", en: "Building over ice" },
              why: { tr: "Buz eridikçe içeceğe su katar. Doğru sıra, sıcak espressonun buzu hızla eritip kahveyi sulandırmasını azaltır.", en: "Melting ice adds water to the drink. The right order keeps hot espresso from melting the ice fast and watering the coffee down." },
              how: [
                { tr: "Süt buzdolabından soğuk gelsin, ısıtılmaz.", en: "Use fridge-cold milk; don't heat it." },
                { tr: "Sıra: buz, soğuk süt, en son espresso. Süt, espressoyu buza ulaşmadan soğutur.", en: "Order: ice, cold milk, espresso last. The milk cools the espresso before it reaches the ice." },
                { tr: "Büyük buz küpleri daha yavaş erir.", en: "Large ice cubes melt more slowly." },
              ],
              avoid: { tr: "Espressoyu doğrudan buza dökmek. Buz hızla erir, içecek sulu ve sert olur. Önce sütü koy, espressoyu sütün üstüne dök.", en: "Pouring espresso straight onto ice. It melts fast and the drink turns watery and harsh. Add the milk first and pour the espresso over it." },
            },
          },
          {
            recipeId: "espresso-tonic",
            lesson: {
              skill: { tr: "Gazlı tabana kahve", en: "Coffee on a fizzy base" },
              why: { tr: "Espresso gazlı toniğe çarpınca tonik köpürür. Doğru sıra ve yavaş döküm hem taşmayı önler hem katmanları ayrı tutar.", en: "Espresso hitting fizzy tonic makes it foam. The right order and a slow pour prevent overflow and keep the layers apart." },
              how: [
                { tr: "Bardağı buzla doldur, önce toniği koy, espressoyu en son ekle.", en: "Fill the glass with ice, add the tonic first, espresso last." },
                { tr: "Tonik buz gibi soğuk ve yeni açılmış olsun; gazını zamanla kaybeder.", en: "Use fridge-cold, freshly opened tonic; it loses fizz over time." },
                { tr: "Espressoyu yavaşça dök, istersen bir kaşığın sırtından.", en: "Pour the espresso slowly, over the back of a spoon if you like." },
              ],
              avoid: { tr: "Espressoyu hızlı dökmek. Tonik köpürüp taşar. Yavaş dök; biraz soğumuş espresso daha az köpürtür.", en: "Pouring the espresso fast. The tonic foams and overflows. Pour slowly; slightly cooled espresso foams less." },
            },
          },
        ],
      },
    ],
  },
  {
    id: "tezgah",
    title: { tr: "Tezgâh Yolu", en: "Counter Path" },
    chapters: [
      {
        id: "sutlu-sicak",
        title: { tr: "Sütlü sıcaklar", en: "Warm & milky" },
        badgeId: "bolum-sutlu-sicak",
        stops: [
          {
            recipeId: "hot-chocolate",
            lesson: {
              skill: { tr: "Çikolatayı sütte eritmek", en: "Melting chocolate into milk" },
              why: { tr: "Sıcak çikolatanın pürüzsüzlüğü çikolatanın nasıl eridiğine bağlıdır. Süt kaynarsa çikolata ayrışır ve içecek taneli olur.", en: "Smooth hot chocolate depends on how the chocolate melts. If the milk boils, the chocolate separates and the drink turns grainy." },
              how: [
                { tr: "Tablet çikolatayı ince doğra. Küçük parçalar eşit erir.", en: "Finely chop bar chocolate. Small pieces melt evenly." },
                { tr: "Sütü kenarlarda küçük kabarcıklar görünene dek ısıt, kaynatma.", en: "Heat the milk until small bubbles appear at the edges; don't let it boil." },
                { tr: "Ocaktan al, çikolatayı ekle ve eriyene dek çırp.", en: "Take it off the heat, add the chocolate and whisk until it melts." },
              ],
              avoid: { tr: "Damla çikolata. Zor erir ve parça bırakır. Tablet çikolata seç.", en: "Chocolate chips. They melt poorly and leave lumps. Choose bar chocolate." },
            },
          },
          {
            recipeId: "chai-latte",
            lesson: {
              skill: { tr: "Baharatı demlemek", en: "Steeping spices" },
              why: { tr: "Chai'nin kokusu baharatın yağlarından gelir. Hafifçe ezilen baharat bu yağları sıcak suya bırakır.", en: "The scent of chai comes from the oils in the spices. Lightly crushed spices release these oils into the hot water." },
              how: [
                { tr: "Kakule, tarçın, karanfil ve karabiberi havanda hafifçe ez, toz etme.", en: "Lightly crush the cardamom, cinnamon, cloves and peppercorns in a mortar; don't grind them to powder." },
                { tr: "Baharatı ve çayı suyla kısık ateşte çok hafif kaynat.", en: "Bring the spices and tea to a very gentle simmer with the water over low heat." },
                { tr: "Sütü ekle, kaynatmadan ısıt, ocaktan alıp 2 dakika demle ve süz.", en: "Add the milk, heat it without boiling, take it off the heat, steep for 2 minutes and strain." },
              ],
              avoid: { tr: "Çayı uzun demlemek. Uzun demlenen çay acılaşır. Daha güçlü chai için süreyi değil çayı artır.", en: "Steeping the tea too long. Over-steeped tea turns bitter. For a stronger chai, add more tea, not more time." },
            },
          },
        ],
      },
      {
        id: "matcha",
        title: { tr: "Matcha", en: "Matcha" },
        badgeId: "bolum-matcha",
        stops: [
          {
            recipeId: "matcha-latte",
            lesson: {
              skill: { tr: "Topaksız çırpma, doğru ısı", en: "Lump-free whisking at the right heat" },
              why: { tr: "Matchanın topaklanması normaldir, bozulduğunu göstermez. Elemek topakları dağıtır ve çırpmayı kolaylaştırır.", en: "Clumping is normal for matcha and doesn't mean it has gone off. Sifting breaks up the lumps and makes whisking easier." },
              how: [
                { tr: "3 g matchayı süzgeçten ele.", en: "Sift 3 g of matcha through a strainer." },
                { tr: "Kaynar suyu önce bir fincana dök; böylece yaklaşık 80 °C'ye iner.", en: "Pour boiling water into a cup first; this brings it down to about 80 °C." },
                { tr: "M çizerek 15 saniye kuvvetle çırp, daire çizme.", en: "Whisk briskly in an M shape for 15 seconds; don't stir in circles." },
              ],
              avoid: { tr: "Kaynar suyu doğrudan matchaya dökmek ya da uzun çırpmak. İkisi de matchayı acılaştırır.", en: "Pouring boiling water straight onto the matcha, or whisking it too long. Both make it bitter." },
            },
          },
          {
            recipeId: "iced-matcha-latte",
            lesson: {
              skill: { tr: "Katmanlı servis", en: "Layered serving" },
              why: { tr: "Buzlu matcha lattede süt ve buz önce bardağa konur, matcha en üste yavaşça dökülür. Böylece yeşil katman sütün üstünde kalır.", en: "In an iced matcha latte the milk and ice go into the glass first and the matcha is poured slowly on top. That way the green layer sits above the milk." },
              how: [
                { tr: "Bardağı yarısına kadar buzla doldur, 100 ml soğuk süt ekle.", en: "Fill the glass halfway with ice and add 100 ml of cold milk." },
                { tr: "Matchayı sıcak lattedeki gibi ele ve çırp.", en: "Sift and whisk the matcha as for the hot latte." },
                { tr: "Sütün üstüne yavaşça dök. İçmeden önce karıştır.", en: "Pour it slowly over the milk. Stir before drinking." },
              ],
              avoid: { tr: "Matchayı hızlı dökmek. Süte karışır, katman kalmaz. Yavaşça dök.", en: "Pouring the matcha fast. It mixes into the milk and the layer is lost. Pour slowly." },
            },
          },
        ],
      },
      {
        id: "blender",
        title: { tr: "Blender", en: "Blender" },
        badgeId: "bolum-blender",
        stops: [
          {
            recipeId: "milkshake",
            lesson: {
              skill: { tr: "Dondurma–süt oranı", en: "Ice cream to milk ratio" },
              why: { tr: "Milkshake'in kıvamını dondurma ile sütün oranı belirler. Hacimce 4 ölçü dondurmaya 1 ölçü süt koyu bir shake verir.", en: "The ratio of ice cream to milk sets a milkshake's texture. Four parts ice cream to one part milk by volume makes a thick shake." },
              how: [
                { tr: "Dondurmayı 10–15 dakika tezgâhta yumuşat, akışkan olmasın.", en: "Let the ice cream soften on the counter for 10–15 minutes; it shouldn't turn runny." },
                { tr: "Blendere önce sütü, sonra dondurmayı koy.", en: "Put the milk in the blender first, then the ice cream." },
                { tr: "Yalnızca pürüzsüz olana dek çek.", en: "Blend just until smooth." },
              ],
              avoid: { tr: "Buz eklemek ya da fazla çekmek. İkisi de shake'i sulandırır.", en: "Adding ice or blending too long. Both thin the shake." },
            },
          },
          {
            recipeId: "smoothie",
            lesson: {
              skill: { tr: "Kıvamı sıvıyla ayarlamak", en: "Setting the texture with liquid" },
              why: { tr: "Smoothie'nin kıvamını sıvı ayarlar. Koyu gelirse bir yudum su yeter; sıvıyı önce koymak da bıçağın rahat dönmesini sağlar.", en: "Liquid sets a smoothie's texture. If it's too thick, a splash of water is enough; putting the liquid in first also lets the blade turn freely." },
              how: [
                { tr: "Blendere önce sıvıyı, sonra yoğurdu ve meyveyi koy; donmuş meyve en üste.", en: "Put the liquid in the blender first, then the yogurt and fruit; frozen fruit on top." },
                { tr: "Kısık hızda başla, yüksek hıza geç ve yaklaşık 45 saniye çek.", en: "Start on low, switch to high and blend for about 45 seconds." },
                { tr: "Koyuysa bir yudum su ekleyip kısa çek.", en: "If it's too thick, add a splash of water and blend briefly." },
              ],
              avoid: { tr: "Buz eklemek. Tadı sulandırır. Soğuk olsun istersen donmuş meyve kullan.", en: "Adding ice. It waters down the taste. For a cold smoothie, use frozen fruit." },
            },
          },
          {
            recipeId: "fruit-slush",
            lesson: {
              skill: { tr: "Buz yerine donmuş meyve", en: "Frozen fruit instead of ice" },
              why: { tr: "Frozen'ın karla karışık kıvamı buzdan değil donmuş meyveden gelir. Böylece tadı sulanmaz, kıvamı kremamsı olur.", en: "A slush gets its slushy texture from frozen fruit, not ice. That way the taste isn't watered down and the texture turns creamy." },
              how: [
                { tr: "Meyvenin en az yarısı donmuş olsun; tazeyse tepside tek kat yayıp 4–6 saat dondur.", en: "At least half the fruit should be frozen; if it's fresh, spread it in a single layer on a tray and freeze for 4–6 hours." },
                { tr: "Blendere limon suyunu, sonra taze ve donmuş meyveyi koy.", en: "Put the lemon juice in the blender, then the fresh and frozen fruit." },
                { tr: "Kısa kısa çek; karla karışık kıvama gelince dur.", en: "Blend in short pulses; stop once it turns slushy." },
              ],
              avoid: { tr: "Fazla çekmek. Kıvam bozulur, içecek sulanır.", en: "Overblending. The texture breaks down and the drink turns watery." },
            },
          },
        ],
      },
      {
        id: "ferahlatici",
        title: { tr: "Ferahlatıcılar", en: "Refreshers" },
        badgeId: "bolum-ferahlatici",
        stops: [
          {
            recipeId: "lemonade",
            lesson: {
              skill: { tr: "Şeker şurubu, ekşi–tatlı denge", en: "Simple syrup; sweet–sour balance" },
              why: { tr: "Şeker soğuk suda zor erir. Önce şurup yapılırsa limonataya kolayca karışır; tadı limon ve şurupla ayarlanır.", en: "Sugar dissolves poorly in cold water. Made into syrup first, it mixes straight into the lemonade; lemon and syrup set the taste." },
              how: [
                { tr: "Şekeri suyla, eriyene dek 2–3 dakika ısıt ve soğut.", en: "Heat the sugar with the water for 2–3 minutes, until it dissolves, and let it cool." },
                { tr: "1 limonun suyunu (yaklaşık 40 ml), 60 ml şurubu ve 150 ml soğuk suyu karıştır.", en: "Mix the juice of 1 lemon (about 40 ml), 60 ml of syrup and 150 ml of cold water." },
                { tr: "Tadına bak; daha ekşi seversen limon ekle.", en: "Taste it; if you like it more sour, add lemon." },
              ],
              avoid: { tr: "Buzu erken koymak. Beklerken limonatayı sulandırır. Buzu servis anında koy.", en: "Adding the ice too early. Left to sit, it waters the lemonade down. Add the ice just before serving." },
            },
          },
          {
            recipeId: "virgin-mojito",
            lesson: {
              skill: { tr: "Naneyi ezmek", en: "Muddling mint" },
              why: { tr: "Naneyi ezmenin amacı yağını çıkarmaktır. Fazla ezilen yaprak acı bir tat verir.", en: "Muddling mint is about releasing its oils. Overworked leaves taste bitter." },
              how: [
                { tr: "Misket limonu suyunu, naneyi ve şekeri bardağa koy.", en: "Put the lime juice, mint and sugar in the glass." },
                { tr: "Havan tokmağıyla ya da kaşık sapıyla hafifçe bastırıp çevir; yaprakları yırtma.", en: "Press and twist gently with a pestle or a spoon handle; don't tear the leaves." },
                { tr: "Kırık buzla doldur, naneyi dipten yukarı taşıyarak karıştır ve sodayla tamamla.", en: "Fill with crushed ice, stir while lifting the mint from the bottom, and top up with soda." },
              ],
              avoid: { tr: "Naneyi öğütür gibi ezmek. Yaprak yırtılır, içecek acılaşır.", en: "Grinding the mint. Torn leaves make the drink bitter." },
            },
          },
          {
            recipeId: "iced-tea",
            lesson: {
              skill: { tr: "Koyu demle, çalkala", en: "Brew strong, shake" },
              why: { tr: "Buz eridikçe çayı sulandırır; bu yüzden buzlu çay normalden koyu demlenir. Buzla çalkalamak çayı hızla soğutur ve köpürtür.", en: "Melting ice waters tea down, so iced tea is brewed stronger than usual. Shaking it with ice chills it fast and gives it a foam." },
              how: [
                { tr: "Çayı koyu demle; siyah çayda 2 poşeti 150 ml sıcak suda 3 dakika.", en: "Brew the tea strong; for black tea, 2 bags in 150 ml of hot water for 3 minutes." },
                { tr: "Shaker'ın yarısını buzla doldur, sıcak çayı ve şurubu dök.", en: "Fill the shaker halfway with ice and pour in the hot tea and the syrup." },
                { tr: "Kapağı kapat, 30 saniye kuvvetle çalkala ve köpüğüyle bardağa dök.", en: "Close the lid, shake hard for 30 seconds and pour into a glass with the foam." },
              ],
              avoid: { tr: "Çayı normal güçte demlemek. Buz eriyince çay sulanır. Suyu yarıya indir, çayı koyu tut.", en: "Brewing the tea at normal strength. Once the ice melts, it turns watery. Halve the water and keep it strong." },
            },
          },
        ],
      },
    ],
  },
];
