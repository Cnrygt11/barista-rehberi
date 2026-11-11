import { format } from "../format";

describe("format", () => {
  test("yer tutucuları doldurur", () => {
    expect(format("Adım {n} / {total}", { n: 2, total: 5 })).toBe("Adım 2 / 5");
  });

  test("aynı yer tutucu birden çok kez geçebilir", () => {
    expect(format("{a}{a}", { a: "x" })).toBe("xx");
  });

  test("tanımsız yer tutucu olduğu gibi kalır", () => {
    expect(format("Step {n}", {})).toBe("Step {n}");
  });
});
