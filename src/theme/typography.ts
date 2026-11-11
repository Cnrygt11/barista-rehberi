// Ağırlık aile adında taşınır; fontWeight kullanılmaz.
export const FONTS = {
  display: "BigShouldersDisplay_900Black",
  unit: "BigShouldersDisplay_700Bold",
  regular: "InstrumentSans_400Regular",
  medium: "InstrumentSans_500Medium",
  semibold: "InstrumentSans_600SemiBold",
} as const;

export interface TextStyleToken {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
}

export interface Typography {
  display: TextStyleToken;
  displaySmall: TextStyleToken;
  hero: TextStyleToken;
  number: TextStyleToken;
  numberSmall: TextStyleToken;
  unit: TextStyleToken;
  cardTitle: TextStyleToken;
  body: TextStyleToken;
  bodyLarge: TextStyleToken;
  label: TextStyleToken;
  caption: TextStyleToken;
}

export const TYPE: Typography = {
  display: { fontFamily: FONTS.display, fontSize: 44, lineHeight: 52 },
  displaySmall: { fontFamily: FONTS.display, fontSize: 28, lineHeight: 34 },
  hero: { fontFamily: FONTS.display, fontSize: 52, lineHeight: 62 },
  number: { fontFamily: FONTS.display, fontSize: 32, lineHeight: 38 },
  numberSmall: { fontFamily: FONTS.display, fontSize: 28, lineHeight: 34 },
  unit: { fontFamily: FONTS.unit, fontSize: 16, lineHeight: 20 },
  cardTitle: { fontFamily: FONTS.semibold, fontSize: 16, lineHeight: 20 },
  body: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 22 },
  bodyLarge: { fontFamily: FONTS.regular, fontSize: 17, lineHeight: 24 },
  label: { fontFamily: FONTS.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: FONTS.medium, fontSize: 12, lineHeight: 16 },
};
