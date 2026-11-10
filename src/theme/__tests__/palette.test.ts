import { colors } from "@/ui/theme";
import { PALETTES } from "../palette";
import { FONTS, TYPE } from "../typography";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each(["light", "dark"] as const)("%s palet kontrastı", (scheme) => {
  const p = PALETTES[scheme];

  test.each(["bg", "surface"] as const)("text, %s üzerinde en az 4.5:1", (bg) => {
    expect(contrast(p.text, p[bg])).toBeGreaterThanOrEqual(4.5);
  });

  test.each(["bg", "surface"] as const)("textMuted, %s üzerinde en az 4.5:1", (bg) => {
    expect(contrast(p.textMuted, p[bg])).toBeGreaterThanOrEqual(4.5);
  });

  test.each(["bg", "surface"] as const)("number, %s üzerinde en az 3:1", (bg) => {
    expect(contrast(p.number, p[bg])).toBeGreaterThanOrEqual(3);
  });

  test("onSelected, selected üzerinde en az 4.5:1", () => {
    expect(contrast(p.onSelected, p.selected)).toBeGreaterThanOrEqual(4.5);
  });

  test("meterFill, track üzerinde en az 3:1", () => {
    expect(contrast(p.meterFill, p.track)).toBeGreaterThanOrEqual(3);
  });
});

describe("palet değerleri", () => {
  test("açık palet kilitli renklerden kurulur", () => {
    expect(PALETTES.light.bg).toBe(colors.cream);
    expect(PALETTES.light.surface).toBe(colors.milk);
    expect(PALETTES.light.text).toBe(colors.espresso);
    expect(PALETTES.light.selected).toBe(colors.espresso);
    expect(PALETTES.light.onSelected).toBe(colors.milk);
    expect(PALETTES.light.accent).toBe(colors.accent);
  });

  test("koyu palet kilitli renkleri ve gece tonunu kullanır", () => {
    expect(PALETTES.dark.bg).toBe("#1A110C");
    expect(PALETTES.dark.text).toBe(colors.milk);
    expect(PALETTES.dark.selected).toBe(colors.caramel);
    expect(PALETTES.dark.onSelected).toBe("#1A110C");
    expect(PALETTES.dark.accent).toBe(colors.accent);
  });

  test("dolu gösterge: açıkta espresso, koyuda süt", () => {
    expect(PALETTES.light.meterFill).toBe("#3B2418");
    expect(PALETTES.dark.meterFill).toBe("#FFF8F0");
  });
});

describe("yazı ölçeği", () => {
  test("aile adları", () => {
    expect(FONTS).toEqual({
      display: "BigShouldersDisplay_900Black",
      unit: "BigShouldersDisplay_700Bold",
      regular: "InstrumentSans_400Regular",
      medium: "InstrumentSans_500Medium",
      semibold: "InstrumentSans_600SemiBold",
    });
  });

  test("boyut, satır yüksekliği ve aile eşleşmesi", () => {
    const row = (k: keyof typeof TYPE) =>
      [TYPE[k].fontFamily, TYPE[k].fontSize, TYPE[k].lineHeight] as const;
    expect(row("display")).toEqual([FONTS.display, 44, 40]);
    expect(row("displaySmall")).toEqual([FONTS.display, 28, 26]);
    expect(row("hero")).toEqual([FONTS.display, 52, 46]);
    expect(row("number")).toEqual([FONTS.display, 32, 30]);
    expect(row("numberSmall")).toEqual([FONTS.display, 28, 26]);
    expect(row("unit")).toEqual([FONTS.unit, 16, 16]);
    expect(row("cardTitle")).toEqual([FONTS.semibold, 16, 20]);
    expect(row("body")).toEqual([FONTS.regular, 15, 22]);
    expect(row("label")).toEqual([FONTS.medium, 13, 18]);
    expect(row("caption")).toEqual([FONTS.medium, 12, 16]);
  });

  test("fontWeight kullanılmaz", () => {
    for (const style of Object.values(TYPE)) {
      expect(style).not.toHaveProperty("fontWeight");
    }
  });
});
