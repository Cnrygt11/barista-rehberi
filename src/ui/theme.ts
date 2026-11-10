export const colors = {
  cream: "#F5EBDD",
  caramel: "#C68B59",
  espresso: "#3B2418",
  milk: "#FFF8F0",
  accent: "#7FA67A",
} as const;

// Küçük metin ve ikonlar için süt beyazı üzerinde okunur ikincil renk
// (espresso'nun ~%65'i, 4.5:1 üzeri). `colors` nesnesi kilitli olduğu için ayrı sabit.
// Yalnızca süt beyazı zeminde kullan (4.60:1); krem zeminde 4.11:1 olduğu için kullanma.
export const mutedText = "#806E64";

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 16, lg: 24 } as const;

export const typography = {
  title: { fontSize: 28, fontWeight: "700" },
  cardTitle: { fontSize: 18, fontWeight: "700" },
  body: { fontSize: 14, fontWeight: "400" },
  caption: { fontSize: 12, fontWeight: "500" },
} as const;
