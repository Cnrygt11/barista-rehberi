import { Skia } from "@shopify/react-native-skia";

export function svgPath(d: string) {
  return Skia.Path.MakeFromSVGString(d) ?? d;
}
