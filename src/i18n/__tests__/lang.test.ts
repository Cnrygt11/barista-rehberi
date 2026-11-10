import { loc, parseStoredLang, pickInitialLang } from "../lang";

describe("pickInitialLang", () => {
  test.each([
    ["tr", "tr"],
    ["en", "en"],
    ["de", "en"],
    [null, "en"],
    [undefined, "en"],
  ] as const)("%s -> %s", (input, expected) => {
    expect(pickInitialLang(input)).toBe(expected);
  });
});

describe("parseStoredLang", () => {
  test("geçerli değerler", () => {
    expect(parseStoredLang("en")).toBe("en");
    expect(parseStoredLang("tr")).toBe("tr");
  });
  test("geçersiz değerler null döner", () => {
    expect(parseStoredLang("fr")).toBeNull();
    expect(parseStoredLang("")).toBeNull();
    expect(parseStoredLang(null)).toBeNull();
    expect(parseStoredLang(undefined)).toBeNull();
  });
});

test("loc seçilen dilin metnini döner", () => {
  expect(loc({ tr: "Süt", en: "Milk" }, "en")).toBe("Milk");
  expect(loc({ tr: "Süt", en: "Milk" }, "tr")).toBe("Süt");
});
