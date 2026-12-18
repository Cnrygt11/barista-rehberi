import type { Badge } from "../badges";
import { validateBadges, validateCatalog } from "../validate";
import type { Path } from "../path";
import type { Item, PathId, Recipe } from "../types";

const L = (tr: string, en: string = tr) => ({ tr, en });

function validItems(): Item[] {
  return [
    { id: "sut", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
    { id: "kahve-cekirdegi", name: L("Kahve çekirdeği", "Coffee beans"), kind: "ingredient", category: L("Kahve", "Coffee") },
    { id: "espresso-makinesi", name: L("Espresso makinesi", "Espresso machine"), kind: "equipment", category: L("Kahve makineleri", "Coffee machines") },
    { id: "v60", name: L("V60"), kind: "equipment", category: L("Demleme ekipmanı", "Brewing gear") },
  ];
}

function validRecipe(): Recipe {
  return {
    id: "latte",
    name: L("Latte"),
    description: L("Sütlü kahve", "Coffee with milk"),
    photo: 1,
    category: "kahve",
    // Geçerli katalogda her etikette en az bir tarif olmalı.
    tags: ["sert", "sutlu", "tatli", "soguk", "demleme", "meyveli"],
    profile: { strength: 1, sweetness: 1, milkiness: 3 },
    servingMl: 240,
    methods: [
      {
        id: "makine",
        label: L("Espresso makinesiyle", "With an espresso machine"),
        equipment: [{ itemId: "espresso-makinesi" }],
        ingredients: [
          { itemId: "kahve-cekirdegi", amount: L("18 g") },
          { itemId: "sut", amount: L("200 ml") },
        ],
        steps: [{ text: L("Çek", "Pull"), animation: { type: "extract", vessel: "machine" } }],
      },
    ],
  };
}

function lesson(how: { tr: string; en: string }[] = [L("Isıt", "Heat")]) {
  return { skill: L("Beceri", "Skill"), why: L("Neden", "Why"), how, avoid: L("Kaçın", "Avoid") };
}

function chapter(id: string, recipeIds: string[]) {
  return { id, title: L("Bölüm", "Chapter"), badgeId: `bolum-${id}`, stops: recipeIds.map((recipeId) => ({ recipeId, lesson: lesson() })) };
}

function path(id: PathId, chapters: ReturnType<typeof chapter>[]): Path {
  return { id, title: L("Yol", "Path"), chapters };
}

function ok() {
  return { recipes: [validRecipe()], items: validItems(), paths: [path("kahve", [chapter("sut", ["latte"])])] };
}

function expectError(input: ReturnType<typeof ok>, part: string) {
  const errors = validateCatalog(input);
  expect(errors).toContainEqual(expect.stringContaining(part));
}

describe("validateCatalog", () => {
  describe("aromalar", () => {
    const withAromas = (aromas: Recipe["aromas"]) => {
      const input = ok();
      input.recipes[0].aromas = aromas;
      return input;
    };
    const sade = { id: "sade", label: L("Sade", "Plain") };

    test("geçerli aroma hata vermez", () =>
      expect(
        validateCatalog(
          withAromas([sade, { id: "vanilya", label: L("Vanilya", "Vanilla"), sweetness: 2, methods: { makine: { ingredients: [{ itemId: "sut", amount: L("180 ml") }] } } }]),
        ),
      ).toEqual([]));

    test("boş aroma listesi", () => expectError(withAromas([]), "recipe latte: empty aromas"));

    test("tekrar eden aroma id", () => expectError(withAromas([sade, sade]), 'recipe latte: duplicate aroma id "sade"'));

    test("aroma etiketi iki dilde dolu", () =>
      expectError(withAromas([{ id: "sade", label: { tr: "Sade", en: " " } }]), "recipe latte/aroma sade: missing en text at label"));

    test("bilinmeyen yöntem", () =>
      expectError(withAromas([{ ...sade, methods: { moka: {} } }]), 'recipe latte/aroma sade: unknown method "moka"'));

    test("override içinde bilinmeyen öğe ve boş adım metni", () => {
      const input = withAromas([
        {
          ...sade,
          methods: {
            makine: {
              ingredients: [{ itemId: "yok", amount: L("1") }],
              steps: [{ text: L(""), animation: { type: "extract", vessel: "machine" } }],
            },
          },
        },
      ]);
      expectError(input, 'recipe latte/makine/aroma sade: unknown item "yok"');
      expectError(input, "recipe latte/makine/aroma sade step 1: missing tr text at text");
    });

    test("override'ın ekipmanı denetlenir: bilinmeyen öğe ve malzeme olan öğe", () => {
      const input = withAromas([{ ...sade, methods: { makine: { equipment: [{ itemId: "yok" }, { itemId: "sut" }] } } }]);
      expectError(input, 'recipe latte/makine/aroma sade: unknown item "yok"');
      expectError(input, 'recipe latte/makine/aroma sade: "sut" is not equipment');
    });

    test("override'da adım listesi boş olamaz", () =>
      expectError(withAromas([{ ...sade, methods: { makine: { steps: [] } } }]), "recipe latte/makine/aroma sade: no steps"));

    test("aroma tatlılığı aralıkta", () =>
      expectError(withAromas([{ ...sade, sweetness: 5 as never }]), "recipe latte/aroma sade: sweetness out of range"));
  });

  test("bilinmeyen kategori hata verir", () => {
    const input = ok();
    (input.recipes[0] as { category: string }).category = "çay";
    expectError(input, 'recipe latte: unknown category "çay"');
  });

  test("geçerli katalog hata vermez", () => {
    expect(validateCatalog(ok())).toEqual([]);
  });

  test("tarifi olmayan etiket", () => {
    const input = ok();
    input.recipes[0].tags = ["sert", "sutlu", "tatli", "demleme", "meyveli"];
    expect(validateCatalog(input)).toEqual(["tag soguk: no recipe"]);
  });

  test("tekrarlanan tarif id", () => {
    const input = ok();
    input.recipes = [validRecipe(), validRecipe()];
    expectError(input, 'duplicate recipe id "latte"');
  });

  test("tekrarlanan item id", () => {
    const input = ok();
    input.items.push({ id: "sut", name: L("Süt 2", "Milk 2"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") });
    expectError(input, 'duplicate item id "sut"');
  });

  test("kurala uymayan id", () => {
    const input = ok();
    input.items.push(
      { id: "süt", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
      { id: "Sut", name: L("Süt", "Milk"), kind: "ingredient", category: L("Süt ürünleri", "Dairy") },
    );
    expectError(input, 'invalid id "süt"');
    expectError(input, 'invalid id "Sut"');
  });

  test("sözlükte olmayan malzeme", () => {
    const input = ok();
    input.recipes[0].methods[0].ingredients[1].itemId = "sutt";
    expectError(input, 'recipe latte/makine: unknown item "sutt"');
  });

  test("ekipman alanında malzeme", () => {
    const input = ok();
    input.recipes[0].methods[0].equipment = [{ itemId: "sut" }];
    expectError(input, 'recipe latte/makine: "sut" is not equipment');
  });

  test("aynı yöntem id'si iki kez", () => {
    const input = ok();
    input.recipes[0].methods.push({ ...input.recipes[0].methods[0] });
    expectError(input, 'recipe latte: duplicate method id "makine"');
  });

  test("yöntemde aynı öğe iki kez", () => {
    const input = ok();
    input.recipes[0].methods[0].ingredients.push({ itemId: "kahve-cekirdegi", amount: L("5 g") });
    expectError(input, 'recipe latte/makine: duplicate item "kahve-cekirdegi"');
  });

  test("ekipman ve malzemede aynı öğe", () => {
    const input = ok();
    input.recipes[0].methods[0].equipment.push({ itemId: "sut" });
    expectError(input, '"sut" is not equipment');
    expectError(input, 'recipe latte/makine: duplicate item "sut"');
  });

  test("malzeme alanında ekipman", () => {
    const input = ok();
    input.recipes[0].methods[0].ingredients[0].itemId = "v60";
    expectError(input, '"v60" is not an ingredient');
  });

  test("bilinmeyen animasyon tipi", () => {
    const input = ok();
    input.recipes[0].methods[0].steps[0].animation.type = "spin" as never;
    expectError(input, 'recipe latte/makine step 1: unknown animation "spin"');
  });

  test("bilinmeyen kap", () => {
    const input = ok();
    input.recipes[0].methods[0].steps[0].animation.vessel = "mug" as never;
    expectError(input, 'unknown vessel "mug"');
  });

  test("etiketsiz tarif", () => {
    const input = ok();
    input.recipes[0].tags = [];
    expectError(input, "recipe latte: no tags");
  });

  test("yöntemsiz tarif", () => {
    const input = ok();
    input.recipes[0].methods = [];
    expectError(input, "recipe latte: no methods");
  });

  test("adımsız yöntem", () => {
    const input = ok();
    input.recipes[0].methods[0].steps = [];
    expectError(input, "recipe latte/makine: no steps");
  });

  test("aralık dışı profil", () => {
    const input = ok();
    input.recipes[0].profile.strength = 4 as never;
    expectError(input, "recipe latte: strength out of range");
  });

  test("fotoğrafsız tarif", () => {
    const input = ok();
    input.recipes[0].photo = undefined as unknown as number;
    expectError(input, "recipe latte: missing photo");
  });

  test("yolda olmayan tarif id", () => {
    const input = ok();
    input.paths[0].chapters = [chapter("sut", ["yok"])];
    expectError(input, 'chapter sut: unknown recipe "yok"');
  });

  test("yolda tekrar", () => {
    const input = ok();
    input.paths[0].chapters = [chapter("sut", ["latte"]), chapter("elle", ["latte"])];
    expectError(input, 'chapter elle: duplicate stop "latte"');
  });

  describe("iki dilli metin", () => {
    test("eksik İngilizce metin", () => {
      const input = ok();
      input.recipes[0].name = L("Latte", "");
      expectError(input, "recipe latte: missing en text at name");
    });

    test("eksik Türkçe metin", () => {
      const input = ok();
      input.recipes[0].methods[0].steps[0].text = L("", "Pull");
      expectError(input, "recipe latte/makine step 1: missing tr text at text");
    });

    test("eksik item çevirisi", () => {
      const input = ok();
      input.items[0].name = L("Süt", "");
      expectError(input, "item sut: missing en text at name");
    });

    test("eksik item kategorisi çevirisi", () => {
      const input = ok();
      input.items[0].category = L("Süt ürünleri", "");
      expectError(input, "item sut: missing en text at category");
    });

    test("boşluktan ibaret metin eksik sayılır", () => {
      const input = ok();
      input.recipes[0].name = L("Latte", "   ");
      expectError(input, "recipe latte: missing en text at name");
    });

    test("eksik açıklama, yöntem etiketi ve miktar", () => {
      const input = ok();
      input.recipes[0].description = L("", "x");
      input.recipes[0].methods[0].label = L("x", "");
      input.recipes[0].methods[0].ingredients[1].amount = L("200 ml", "");
      expectError(input, "recipe latte: missing tr text at description");
      expectError(input, "recipe latte/makine: missing en text at label");
      expectError(input, "recipe latte/makine: missing en text at ingredients[sut].amount");
    });

    test("tip varsa her iki dilde dolu olmalı, yoksa serbest", () => {
      const input = ok();
      expect(validateCatalog(input)).toEqual([]);
      input.recipes[0].methods[0].steps[0].tip = L("ipucu", "");
      expectError(input, "recipe latte/makine step 1: missing en text at tip");
    });
  });

  describe("animasyon params", () => {
    function withStep(animation: unknown, timerSec?: number) {
      const input = ok();
      const step = input.recipes[0].methods[0].steps[0];
      step.animation = animation as never;
      if (timerSec !== undefined) step.timerSec = timerSec;
      return input;
    }

    function expectOnly(input: ReturnType<typeof ok>, part: string) {
      const errors = validateCatalog(input);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain(part);
    }

    test("geçerli tipli parametreler hata vermez", () => {
      expect(
        validateCatalog(withStep({ type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } })),
      ).toEqual([]);
      expect(validateCatalog(withStep({ type: "drizzle", vessel: "cup", params: { liquid: "syrup" } }))).toEqual([]);
      expect(validateCatalog(withStep({ type: "timer", vessel: "frenchPress" }, 240))).toEqual([]);
    });

    test("pour params yok", () => {
      expectOnly(withStep({ type: "pour", vessel: "cup" }), "pour needs params.liquid");
    });

    test("squeeze sıvı ister", () => {
      expectOnly(withStep({ type: "squeeze", vessel: "glass" } as never), "squeeze needs params.liquid");
      expect(validateCatalog(withStep({ type: "squeeze", vessel: "glass", params: { liquid: "lemonade", amount: 60 } }))).toEqual([]);
    });

    test("blend taban ve sonuç ister", () => {
      expectOnly(withStep({ type: "blend", vessel: "blender", params: { result: "milk" } } as never), "blend needs params.base");
      expectOnly(withStep({ type: "blend", vessel: "blender", params: { base: [], result: "milk" } } as never), "blend needs params.base");
      expectOnly(withStep({ type: "blend", vessel: "blender", params: { base: ["milk"] } } as never), "blend needs params.result");
      expectOnly(withStep({ type: "blend", vessel: "blender", params: { base: ["milk"], result: "ayran" } } as never), 'unknown liquid "ayran"');
      expect(validateCatalog(withStep({ type: "blend", vessel: "blender", params: { base: ["milk", "ice"], result: "fruit", amount: 300 } }))).toEqual([]);
    });

    test("pour bilinmeyen sıvı", () => {
      expectOnly(withStep({ type: "pour", vessel: "cup", params: { liquid: "cola" } }), 'unknown liquid "cola"');
    });

    test.each([0, -5, "200"])("amount %p pozitif sayı değil", (amount) => {
      expectOnly(
        withStep({ type: "pour", vessel: "cup", params: { liquid: "milk", amount } }),
        "amount must be > 0",
      );
    });

    test("base içinde bilinmeyen sıvı", () => {
      expectOnly(
        withStep({ type: "stir", vessel: "cup", params: { base: ["milk", "ayran"] } }),
        'unknown liquid "ayran"',
      );
    });

    test("base en fazla 4 katman (çizici 5 katman çizer)", () => {
      expect(
        validateCatalog(withStep({ type: "stir", vessel: "cup", params: { base: ["espresso", "milk", "foam", "syrup"] } })),
      ).toEqual([]);
      expectOnly(
        withStep({ type: "stir", vessel: "cup", params: { base: ["espresso", "milk", "foam", "syrup", "water"] } }),
        "base too long",
      );
    });

    test("drizzle yalnızca syrup ya da chocolate", () => {
      expectOnly(
        withStep({ type: "drizzle", vessel: "cup", params: { liquid: "milk" } }),
        "drizzle liquid must be syrup or chocolate",
      );
    });

    // Sayaçlı adımda timerSec unutulursa yakalanır; sayaçsız durağan sahne açıkça işaretlenir (C4).
    test("timer adımı timerSec olmadan", () => {
      expectOnly(withStep({ type: "timer", vessel: "frenchPress" }), "timer step needs timerSec or params.still");
    });

    test("durağan timer timerSec olmadan geçerli", () => {
      expect(validateCatalog(withStep({ type: "timer", vessel: "frenchPress", params: { still: true } }))).toEqual([]);
    });

    test("durağan timer'a timerSec verilmez", () => {
      expectOnly(withStep({ type: "timer", vessel: "frenchPress", params: { still: true } }, 60), "still timer has no timerSec");
    });

    test("timerSec 0", () => {
      expectOnly(withStep({ type: "timer", vessel: "frenchPress" }, 0), "timerSec must be > 0");
    });

    test("timer dışı parçada da timerSec > 0 olmalı", () => {
      expectOnly(withStep({ type: "extract", vessel: "machine" }, -1), "timerSec must be > 0");
    });
  });
});

describe("Barista Yolu bölümleri", () => {
  test("boş ders metni", () => {
    const input = ok();
    input.paths[0].chapters[0].stops[0].lesson.why = L("Neden", " ");
    expectError(input, "chapter sut/latte: missing en text at why");
  });

  test("Nasıl maddesi yok", () => {
    const input = ok();
    input.paths[0].chapters[0].stops[0].lesson = lesson([]);
    expectError(input, "chapter sut/latte: no how");
  });

  test("boş bölüm başlığı", () => {
    const input = ok();
    input.paths[0].chapters[0].title = L("", "Chapter");
    expectError(input, "chapter sut: missing tr text at title");
  });

  describe("iki yol", () => {
    const withCocoa = () => {
      const input = ok();
      input.recipes.push({ ...validRecipe(), id: "sicak-cikolata", category: "diger" });
      return input;
    };

    test("Tezgâh Yolu'nda diğer içecek hata vermez", () => {
      const input = withCocoa();
      input.paths.push(path("tezgah", [chapter("sicaklar", ["sicak-cikolata"])]));
      expect(validateCatalog(input)).toEqual([]);
    });

    test("iki yolda aynı bölüm id'si", () => {
      const input = withCocoa();
      input.paths.push(path("tezgah", [chapter("sut", ["sicak-cikolata"])]));
      expectError(input, 'duplicate chapter id "sut"');
    });

    test("iki yolda aynı tarif", () => {
      const input = ok();
      input.paths.push(path("tezgah", [chapter("sicaklar", ["latte"])]));
      expectError(input, 'chapter sicaklar: duplicate stop "latte"');
    });

    test("yolun kategorisine uymayan durak", () => {
      const input = ok();
      input.paths.push(path("tezgah", [chapter("sicaklar", ["latte"])]));
      expectError(input, 'path tezgah/chapter sicaklar: "latte" is not a diger recipe');
      const coffee = withCocoa();
      coffee.paths[0].chapters[0].stops.push(...chapter("x", ["sicak-cikolata"]).stops);
      expectError(coffee, 'path kahve/chapter sut: "sicak-cikolata" is not a kahve recipe');
    });

    test("tekrar eden yol id'si", () => {
      const input = ok();
      input.paths.push(path("kahve", []));
      expectError(input, 'duplicate path id "kahve"');
    });
  });

  test("tekrarlanan bölüm id", () => {
    const input = ok();
    input.paths[0].chapters = [chapter("sut", ["latte"]), chapter("sut", [])];
    expectError(input, 'duplicate chapter id "sut"');
  });
});

describe("validateBadges", () => {
  const badge = (patch: Partial<Badge> = {}): Badge => ({
    id: "x",
    name: L("X"),
    description: L("Y"),
    icon: "cafe-outline",
    rule: { kind: "first", category: "kahve" },
    ...patch,
  });
  const titles = [{ name: L("Çırak", "Apprentice") }];

  test("bilinmeyen bölüm", () =>
    expect(validateBadges([badge({ rule: { kind: "chapter", chapterId: "yok" } })], titles, [path("kahve", [chapter("sut", [])])])).toContain(
      'badge x: unknown chapter "yok"',
    ));

  test("bilinen bölüm hata vermez", () =>
    expect(validateBadges([badge({ rule: { kind: "chapter", chapterId: "sut" } })], titles, [path("kahve", [chapter("sut", [])])])).toEqual([]));

  test("bilinmeyen yol", () =>
    expect(
      validateBadges([badge({ rule: { kind: "path", pathId: "tezgah", fraction: 1 } })], titles, [path("kahve", [])]),
    ).toContain('badge x: unknown path "tezgah"'));

  test("geçerli rozet ve unvan hata vermez", () => expect(validateBadges([badge()], titles, [])).toEqual([]));

  test("boş en adı", () =>
    expect(validateBadges([badge({ name: { tr: "X", en: " " } })], titles, [])).toContain("badge x: missing en text at name"));

  test("tekrar eden id", () =>
    expect(validateBadges([badge(), badge()], titles, [])).toContain('duplicate badge id "x"'));

  test("bilinmeyen etiket", () =>
    expect(
      validateBadges([badge({ rule: { kind: "tag", category: "kahve", tag: "y" as never } })], titles, []),
    ).toContain('badge x: unknown tag "y"'));

  test("bilinmeyen kategori", () =>
    expect(
      validateBadges([badge({ rule: { kind: "all", category: "çay" as never } })], titles, []),
    ).toContain('badge x: unknown category "çay"'));

  test("boş unvan", () =>
    expect(validateBadges([badge()], [{ name: { tr: "", en: "A" } }], [])).toContain("title 0: missing tr text at name"));
});
