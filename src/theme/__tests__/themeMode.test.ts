import { parseStoredThemeMode, resolveScheme } from "../themeMode";

describe("parseStoredThemeMode", () => {
  test.each(["system", "light", "dark"] as const)("%s geçerlidir", (mode) => {
    expect(parseStoredThemeMode(mode)).toBe(mode);
  });

  test.each(["fr", "", "Dark"])("geçersiz değer (%j) null döner", (value) => {
    expect(parseStoredThemeMode(value)).toBeNull();
  });

  test("null ve undefined null döner", () => {
    expect(parseStoredThemeMode(null)).toBeNull();
    expect(parseStoredThemeMode(undefined)).toBeNull();
  });
});

describe("resolveScheme", () => {
  test("system modu sistem değerini izler", () => {
    expect(resolveScheme("system", "dark")).toBe("dark");
    expect(resolveScheme("system", "light")).toBe("light");
  });

  test("system modunda sistem değeri yoksa light", () => {
    expect(resolveScheme("system", null)).toBe("light");
    expect(resolveScheme("system", undefined)).toBe("light");
  });

  test("sabit mod sistemin önüne geçer", () => {
    expect(resolveScheme("light", "dark")).toBe("light");
    expect(resolveScheme("dark", "light")).toBe("dark");
    expect(resolveScheme("dark", null)).toBe("dark");
  });
});
