import { Canvas, Path } from "@shopify/react-native-skia";
import { memo, useMemo } from "react";
import { StyleSheet } from "react-native";

import { svgPath } from "@/animation/scene/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { curve, type PathLayout } from "@/ui/pathLayout";

interface Props {
  layout: PathLayout;
  width: number;
  /** Geçilen durak numaraları: o duraktan sonrakine giden parça dolu çizilir. */
  passed: ReadonlySet<number>;
}

/** Yol çizgisi: düğümlerin arkasında, dokunmaları geçirir. Yalnızca yerleşim ya da ilerleme değişince çizilir. */
export const PathLine = memo(function PathLine({ layout, width, passed }: Props) {
  const { c } = useTheme();
  const { done, rest } = useMemo(() => {
    const byNumber = [...layout.nodes].sort((a, b) => a.number - b.number);
    let d = "";
    let r = "";
    for (let i = 0; i + 1 < byNumber.length; i++) {
      const piece = curve(byNumber[i], byNumber[i + 1]);
      if (passed.has(byNumber[i].number)) d += piece;
      else r += piece;
    }
    return { done: d ? svgPath(d) : null, rest: r ? svgPath(r) : null };
  }, [layout, passed]);
  return (
    <Canvas pointerEvents="none" style={[StyleSheet.absoluteFill, { width, height: layout.height }]}>
      {rest && <Path path={rest} style="stroke" strokeWidth={6} strokeCap="round" color={c.track} />}
      {done && <Path path={done} style="stroke" strokeWidth={6} strokeCap="round" color={c.number} />}
    </Canvas>
  );
});
