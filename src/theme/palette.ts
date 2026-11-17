import { colors } from "@/ui/theme";
import type { LiquidId } from "@/animation/types";
import type { Scheme } from "./themeMode";

export interface Palette {
  bg: string;
  surface: string;
  text: string;
  textMuted: string;
  number: string;
  track: string;
  divider: string;
  selected: string;
  onSelected: string;
  meterFill: string;
  accent: string;
  scene: { vessel: string } & Record<LiquidId, string>;
}

const NIGHT = "#1A110C";

export const PALETTES: Record<Scheme, Palette> = {
  light: {
    bg: colors.cream,
    surface: colors.milk,
    text: colors.espresso,
    textMuted: "#725E54",
    number: "#9E6234",
    track: "#E3D3BF",
    divider: "#EFE2D2",
    selected: colors.espresso,
    onSelected: colors.milk,
    meterFill: colors.espresso,
    accent: colors.accent,
    scene: {
      vessel: "#D9C3A8",
      espresso: "#3B2418",
      crema: "#C68B59",
      milk: "#FBF3E8",
      foam: "#FFFFFF",
      water: "#76A0AA",
      ice: "#EEF5F6",
      syrup: "#B9832B",
      chocolate: "#5A3A2A",
      brewedCoffee: "#6B4430",
      grounds: "#4A2E20",
      matcha: "#6E8B3D",
      tea: "#A0521D",
      fruit: "#C2405A",
      lemonade: "#BF9420",
    },
  },
  dark: {
    bg: NIGHT,
    surface: "#2A1C14",
    text: colors.milk,
    textMuted: "#C9B4A0",
    number: "#E0A874",
    track: "#4A3528",
    divider: "#3A2A20",
    selected: colors.caramel,
    onSelected: NIGHT,
    meterFill: colors.milk,
    accent: colors.accent,
    scene: {
      vessel: "#4A3528",
      espresso: "#7A4A30",
      crema: "#E0A874",
      milk: "#E8D6C0",
      foam: "#FFF8F0",
      water: "#7FA3AA",
      ice: "#B9D0D4",
      syrup: "#C9902F",
      chocolate: "#A0694A",
      brewedCoffee: "#9A6242",
      grounds: "#9A6847",
      matcha: "#8FB35A",
      tea: "#C9783A",
      fruit: "#D8607A",
      lemonade: "#BF9A26",
    },
  },
};
