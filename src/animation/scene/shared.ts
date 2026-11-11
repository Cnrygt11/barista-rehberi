import { Skia } from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";

import type { Palette } from "@/theme/palette";
import type { LiquidId, SceneState } from "../types";
import type { InnerBox } from "../vessels";

export type ScenePalette = Palette["scene"];

export function liquidColor(palette: ScenePalette, liquid: string | undefined): string {
  "worklet";
  return liquid !== undefined && Object.prototype.hasOwnProperty.call(palette, liquid)
    ? palette[liquid as LiquidId]
    : "transparent";
}

export interface SlotProps {
  scene: SharedValue<SceneState>;
  index: number;
  inner: InnerBox;
  palette: ScenePalette;
}

export function svgPath(d: string) {
  return Skia.Path.MakeFromSVGString(d) ?? d;
}
