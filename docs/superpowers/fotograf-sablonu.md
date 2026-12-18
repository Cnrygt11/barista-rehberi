# Fotoğraf Şablonu: Aşama 6

- **Tarih:** 2026-11-12
- **Bağlı spec:** `specs/2026-11-12-asama-6-icerik-design.md` §5, ana spec §10.3
- **Kullanım:** Aşağıdaki şablonda `{KAHVE}` ve `{SUNUM}` yerine tablodaki satır yazılır. Prompt İngilizcedir; görsel modelleri İngilizce fotoğraf diline daha iyi yanıt verir. Kare (1:1) oran seçilir, mümkünse en yüksek çözünürlük.
- **Durum:** Onaylandı (2026-11-12). Deneme görsellerinde sabit kısım (masa, duvar, ışık, açı) iki görselde de tuttu. Türk Kahvesi sunumu birebir çıktı. Latte'de model fincan yerine cam kupa çizdi ve latte art koymadı; Latte satırı daha açık yazıldı.

## Teslim edilen set (2026-11-12)

- Kullanıcı 29 görseli tek seferde, kendi seçtiği **lacivert duvar ve gri taş masa** zeminiyle üretti. Set kendi içinde tutarlı. Bu zemin, aşağıdaki meşe ve krem şablonun yerini aldı.
- Dosya adları kullanıcının adlarıdır. Dönüştürmede tarif kimliğine eşlenir: `single-espresso` → `espresso`, `risretto` → `ristretto`, `cappucino` → `cappuccino`, `turkish-coffe` → `turk-kahvesi`, `aero-press` → `aeropress`, `mocha-pot` → `moka-pot`.
- Görsel aracı bazı karelerin sağ alt köşesine bir ✦ filigranı koydu. Kırpma, kenardaki nesneleri (AeroPress, French press fincanı) kestiği için kullanılmadı. Filigran, hemen solundaki taş dokusundan 64 px'lik bir parçayla kaplandı.
- Dönüştürme scratchpad'deki bir `sharp` betiğiyle yapıldı. Projeye bağımlılık eklenmedi. Çıktı: 800×800 WebP, kalite 75, dosya başına 24–45 KB.
- **V60 yeniden üretildi (2026-11-13):** ilk görselde pipetli bir buzlu kahve vardı. Yenisi, Chemex fotoğrafı referans zemin olarak eklenip "sıcak filtre kahve, demlik sürahinin üstünde" diye tarif edilerek üretildi (`v60-new.jpg`). Aynı filigran kapatma ve dönüştürmeyle `v60.webp` oldu. Yer tutucu `_yer-tutucu.webp` silindi; katalog testi her tarifin kendi `<id>.webp`'sini kullandığını ve dosyanın diskte olduğunu denetliyor.

## Referanslı prompt (önerilen, 2026-11-12)

Kullanıcı kararı: her fotoğrafın zemini aynı kalır, yalnızca kahve değişir. Bunun için onaylanmış Türk Kahvesi fotoğrafı (`assets/photos/turk-kahvesi.webp` ya da kullanıcının elindeki orijinal JPG) **referans görsel olarak eklenir**. Prompt'ta yalnızca `{KAHVE}` değişir. `{KAHVE}` yerine aşağıdaki tablonun **{KAHVE}** ve **{SUNUM}** sütunları virgülle birleştirilip yazılır.

```
Use the attached photo as the fixed background plate. Keep the oak table, the
cream wall, the window light from the left, the shadows, the camera angle, the
framing and the overall color and grain exactly the same.

Replace only the Turkish coffee cup, its saucer and the glass of water with:
{KAHVE}.

Place the new drink alone at the same spot on the table, at the same scale,
with a soft natural shadow falling to the right like in the original.
Photorealistic, square 1:1.

No people, no hands, no text, no logos, no watermark, no other props on the table.
```

Referans eklenemeyen bir araçta aşağıdaki şablon prompt kullanılır. Bu durumda zemin tutarlıdır ama birebir aynı değildir.

## Şablon prompt

```
A photorealistic close-up photograph of a single serving of {KAHVE}, {SUNUM}.

The drink sits alone at the center of the frame on a warm, honey-toned oak table
with visible natural wood grain. The background is a plain, softly out-of-focus
cream wall, filling the upper part of the frame with calm negative space.

Composition: square 1:1 frame, camera at a 45-degree angle looking down at the
drink, the vessel occupying about half of the frame width, centered, with even
margins on all sides.

Lighting: soft, diffused morning daylight from a window on the left, gentle
highlights on the rim and surface, a soft natural shadow falling to the right.
Warm, inviting, calm atmosphere.

Style: editorial food photography, 50mm lens at f/2.8, shallow depth of field
with the drink's surface in sharp focus, natural color, subtle film grain,
honest and unstyled, with small real-world imperfections such as a few drops
on the rim.

No people, no hands, no text, no logos, no watermark, no other props on the table.
```

Sabit kısım her görselde aynen kalır. Yalnızca ilk satırdaki iki yer tutucu değişir. Bir görsel tutarsız çıkarsa (örneğin açı farklıysa) şablonun ilgili cümlesi değiştirilmez; aynı prompt'la yeniden üretilir.

## Sunum tablosu

Porsiyon ve katmanlar `tarif-kaynaklari.md`'deki seçilen değerlerle tutarlıdır.

| id | {KAHVE} | {SUNUM} |
|---|---|---|
| `espresso` | a single espresso | in a small white porcelain demitasse cup with saucer, the cup about one-third full, topped with a thick hazelnut-brown crema |
| `ristretto` | a ristretto | in a small white porcelain demitasse cup with saucer, a very short shot just covering the bottom of the cup, dense dark-brown crema |
| `doppio` | a double espresso (doppio) | in a white porcelain espresso cup with saucer, the cup about two-thirds full, thick tiger-striped crema |
| `lungo` | a lungo | in a slightly larger white porcelain espresso cup with saucer, nearly full, a thinner and lighter golden crema |
| `americano` | an americano | in a white ceramic mug of about 250 ml, dark brown coffee filled close to the rim with a thin layer of light crema on top |
| `turk-kahvesi` | a Turkish coffee | in a small traditional Turkish coffee cup with a patterned saucer, a thick, velvety, tan-colored foam covering the entire surface, a small glass of water beside it |
| `latte` | a caffè latte | served in a wide, opaque white porcelain cup (not glass) of about 280 ml on a matching white saucer, filled to the rim, the surface showing smooth glossy microfoam with a clear heart-shaped latte art pattern |
| `cappuccino` | a cappuccino | in a white ceramic cup of about 180 ml with saucer, a tall, thick, dome of airy white milk foam rising slightly above the rim, a light dusting of cocoa |
| `flat-white` | a flat white | in a white ceramic cup of about 160 ml with saucer, a very thin glossy microfoam layer with a small tulip latte art, rich caramel-brown color |
| `cortado` | a cortado | in a small clear glass tumbler of about 120 ml, two visible layers: dark espresso at the bottom and warm milk above, almost no foam |
| `espresso-macchiato` | an espresso macchiato | in a small white porcelain demitasse cup with saucer, espresso with crema and a single small spoonful of white milk foam in the center |
| `latte-macchiato` | a latte macchiato | in a tall clear glass of about 300 ml on a saucer with a long spoon, three distinct layers: white milk at the bottom, a light-brown espresso band in the middle, thick white foam on top |
| `mocha` | a caffè mocha | in a white ceramic cup of about 280 ml with saucer, chocolate-brown coffee with a smooth milk foam top and a thin drizzle of chocolate sauce |
| `caramel-macchiato` | a caramel macchiato | in a clear glass mug of about 300 ml, white steamed milk with espresso marks showing through the foam, a crosshatch drizzle of golden caramel sauce on top |
| `affogato` | an affogato | in a small clear glass bowl, a round scoop of vanilla ice cream with a shot of espresso poured over it, the espresso pooling around the base and starting to melt the ice cream |
| `espresso-con-panna` | an espresso con panna | in a small clear glass espresso cup with saucer, dark espresso topped with a generous swirl of white whipped cream |
| `dalgona` | a dalgona whipped coffee | in a clear glass tumbler of about 300 ml, cold white milk with ice cubes, topped with a thick, glossy, caramel-colored whipped coffee cloud |
| `iced-americano` | an iced americano | in a clear glass of about 350 ml filled with ice cubes, dark coffee with a thin layer of crema on top, condensation droplets on the glass |
| `iced-latte` | an iced latte | in a clear glass of about 400 ml with ice cubes, white cold milk with espresso swirling down into it from the top, condensation droplets on the glass |
| `iced-mocha` | an iced mocha | in a clear glass of about 400 ml with ice cubes, cold milk mixed with chocolate-brown coffee, a trace of chocolate sauce on the inner wall, condensation droplets on the glass |
| `cold-brew` | a cold brew coffee | in a clear glass of about 350 ml with large ice cubes, a clear, deep amber-brown coffee, a small glass carafe of cold brew behind it slightly out of focus |
| `frappe` | a Greek frappé | in a tall clear glass with ice cubes and a straw, a thick light-tan foam layer on top over darker iced coffee, condensation droplets on the glass |
| `espresso-tonic` | an espresso tonic | in a clear tall glass with ice cubes, sparkling clear tonic water at the bottom and a dark espresso layer floating on top, visible bubbles |
| `v60` | a pour-over coffee | in a clear glass server of about 300 ml, clear reddish-brown filter coffee, a white ceramic V-shaped cone dripper with a paper filter beside it |
| `chemex` | a pour-over coffee | in a wooden-collared glass hourglass-shaped carafe of about 600 ml, clear amber-brown filter coffee, a small glass cup of coffee beside it |
| `french-press` | a French press coffee | in a glass French press with a stainless steel frame and the plunger pressed down, rich dark coffee inside, a white ceramic cup of coffee beside it |
| `aeropress` | an AeroPress coffee | in a white ceramic cup of about 250 ml, dark smooth coffee, a clear plastic cylindrical piston-style coffee press standing beside it |
| `moka-pot` | a stovetop moka pot coffee | in a small white espresso cup with saucer, dark rich coffee, an eight-sided aluminum stovetop moka pot standing behind it |

**Yeni kahveler (katalog genişlemesi, 2. içerik grubu, 2026-12-10).** Zemin teslim edilen setteki gibi (lacivert duvar, gri taş masa); referans görsel olarak setten bir fotoğraf eklenir.

| id | {KAHVE} | {SUNUM} |
|---|---|---|
| `shaken-espresso` | an iced shaken espresso | in a tall clear glass of about 350 ml with ice cubes, dark espresso with a thick light-tan foam layer on top and a pale ribbon of cold milk slowly swirling down through it, condensation droplets on the glass |
| `blended-iced-coffee` | a blended iced coffee | in a tall clear glass of about 350 ml, a thick, frothy, light-caramel coffee slush with fine crushed ice texture, a domed frothy top, a straw, condensation droplets on the glass |
| `drip-coffee` | a filter coffee from a drip coffee maker | in a white ceramic mug of about 250 ml, clear dark-brown filter coffee with no crema, a glass carafe of coffee behind it slightly out of focus |
| `iced-cappuccino` | an iced cappuccino | in a clear glass of about 350 ml, ice cubes and espresso at the bottom, a thick white layer of cold milk foam on top filling the upper third, condensation droplets on the glass |
| `sutlu-turk-kahvesi` | a Turkish coffee made with milk | in a small traditional Turkish coffee cup with a patterned saucer, a thick, velvety, pale milky-beige foam covering the entire surface, lighter in color than a classic Turkish coffee, a small glass of water beside it |

**Diğer içecekler (katalog genişlemesi, 3. içerik grubu, 2026-12-18).** Zemin aynı (lacivert duvar, gri taş masa); referans görsel olarak setten bir fotoğraf eklenir. Aromalı tariflerde fotoğraf ilk (taban) aromayı gösterir. Prompt'ta `{KAHVE}` yerine içeceğin adı yazılır.

| id | {KAHVE} | {SUNUM} |
|---|---|---|
| `hot-chocolate` | a hot chocolate | in a white ceramic mug of about 250 ml, thick, glossy, dark-brown hot chocolate with a light froth on top, a few wisps of steam |
| `iced-chocolate` | an iced chocolate | in a tall clear glass of about 350 ml with ice cubes, cold milky chocolate-brown drink with a thin frothy top, condensation droplets on the glass |
| `chai-latte` | a chai latte | in a white ceramic mug of about 300 ml, warm caramel-beige spiced milk tea with a light froth and a pinch of ground cinnamon on top, a cinnamon stick and two green cardamom pods beside the mug |
| `iced-chai-latte` | an iced chai latte | in a tall clear glass of about 350 ml with ice cubes, cold white milk at the bottom and amber-brown spiced tea swirling down into it from the top, condensation droplets on the glass |
| `matcha-latte` | a matcha latte | in a wide white ceramic cup of about 250 ml with saucer, smooth bright jade-green matcha with a pale green milk foam top, a small bamboo matcha whisk beside it |
| `iced-matcha-latte` | an iced matcha latte | in a clear glass of about 350 ml with ice cubes, white cold milk at the bottom and a vivid green matcha layer on top, the two colors softly blending at the border, condensation droplets on the glass |
| `milkshake` | a vanilla milkshake | in a tall clear glass of about 400 ml, a thick, smooth, creamy off-white milkshake filled to the rim, a striped paper straw, no ice, condensation droplets on the glass |
| `smoothie` | a strawberry-banana smoothie | in a tall clear glass of about 350 ml, a thick, creamy, soft pink smoothie, a halved fresh strawberry and two banana slices beside the glass |
| `fruit-slush` | a strawberry slush | in a tall clear glass of about 350 ml, a bright red, icy, finely crushed fruit slush with a domed top, a straw, a lemon wedge on the rim, condensation droplets on the glass |
| `lemonade` | a homemade lemonade | in a tall clear glass of about 350 ml with ice cubes, cloudy pale-yellow lemonade, a thin lemon wheel inside the glass and a sprig of fresh mint on top, condensation droplets on the glass |
| `virgin-mojito` | a virgin mojito (non-alcoholic) | in a tall clear highball glass with crushed ice, sparkling soda with bubbles, muddled fresh mint leaves and lime wedges visible inside, a mint sprig on top, condensation droplets on the glass |
| `iced-tea` | a shaken iced tea | in a tall clear glass of about 350 ml with ice cubes, clear amber-red black tea with a thin layer of fine foam on top, a lemon wedge on the rim, condensation droplets on the glass |

**Not:** Chemex, AeroPress ve V60 marka adı prompt'a görsel olarak çizdirilmez; yalnızca biçimleri tarif edilir (logo ve marka yazısı istenmez).

## Dönüştürme hattı

Kullanıcı görseli PNG ya da JPG olarak teslim eder. Claude dönüştürür:

```
npx --yes sharp-cli@<sürüm> -i <girdi> -o assets/photos/<id>.webp resize 800 800 --fit cover -- --quality <q>
```

- **Doğrulanmış komut (2026-11-12, sharp-cli 6.1.0):** proje kökünden
  ```
  npx --yes sharp-cli@6.1.0 -i <girdi> -o assets/photos/<id>.webp resize 800 800 --fit cover -- --quality 75
  ```
  Projeye bağımlılık eklemez. Yer tutucu `assets/photos/_yer-tutucu.webp` bu komutla mevcut PNG'den üretildi.
- Kalite 75'ten başlar; dosya ~60 KB'ı belirgin aşarsa 70'e, belirgin altında kalıp görüntü bozuksa 80'e çekilir.
- Girdi kare değilse `--fit cover` ortadan kırpar. Kahve kadrajın ortasında olduğu için kayıp kenarlardadır.
