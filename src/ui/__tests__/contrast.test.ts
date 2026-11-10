import { colors, mutedText } from "../theme";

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

describe("WCAG kontrast", () => {
  test("pasif sekme rengi süt beyazı üzerinde en az 4.5:1", () => {
    expect(contrast(mutedText, colors.milk)).toBeGreaterThanOrEqual(4.5);
  });

  test("zorluk metni (espresso) kart zemini süt beyazı üzerinde en az 4.5:1", () => {
    expect(contrast(colors.espresso, colors.milk)).toBeGreaterThanOrEqual(4.5);
  });

});
