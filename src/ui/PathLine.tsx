import { Canvas, Group, Path } from "@shopify/react-native-skia";
import { memo, useMemo } from "react";

import { svgPath } from "@/animation/scene/shared";
import { useTheme } from "@/theme/ThemeProvider";
import { curve, type PathLayout, pathTiles, type PathWindow } from "@/ui/pathLayout";

interface Props {
  layout: PathLayout;
  width: number;
  /** Geçilen durak numaraları: o duraktan sonrakine giden parça dolu çizilir. */
  passed: ReadonlySet<number>;
  /** Yalnızca bu aralıktaki parçalar kurulur. */
  window: PathWindow;
}

/**
 * Yol çizgisi: düğümlerin arkasında, dokunmaları geçirir. Bütün yol boyunda tek tuval yerine
 * ekrana yakın, küçük parçalar halinde çizilir; her parça aynı yolu kendi üst kenarı kadar kaydırır.
 */
export const PathLine = memo(function PathLine({ layout, width, passed, window }: Props) {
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
  return pathTiles(window, layout.height).map(({ top, height }) => (
    <Canvas key={top} pointerEvents="none" style={{ position: "absolute", left: 0, top, width, height }}>
      <Group transform={[{ translateY: -top }]}>
        {rest && <Path path={rest} style="stroke" strokeWidth={6} strokeCap="round" color={c.track} />}
        {done && <Path path={done} style="stroke" strokeWidth={6} strokeCap="round" color={c.number} />}
      </Group>
    </Canvas>
  ));
});
