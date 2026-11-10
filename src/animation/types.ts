export const ANIMATION_TYPES = [
  "pour",
  "extract",
  "froth",
  "steam",
  "grind",
  "bloom",
  "stir",
  "ice",
  "drizzle",
  "press",
  "timer",
] as const;

export const VESSEL_IDS = [
  "cup",
  "glass",
  "demitasse",
  "pitcher",
  "v60",
  "chemex",
  "frenchPress",
  "aeropress",
  "moka",
  "cezve",
  "grinder",
  "machine",
] as const;

export type AnimationType = (typeof ANIMATION_TYPES)[number];
export type VesselId = (typeof VESSEL_IDS)[number];

export interface AnimationSpec {
  type: AnimationType;
  vessel: VesselId;
  params?: Record<string, number | string>;
}
