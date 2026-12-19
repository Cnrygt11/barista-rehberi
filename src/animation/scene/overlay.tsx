import { Circle, Group, Path, Text, type SkFont } from "@shopify/react-native-skia";
import { useDerivedValue, type DerivedValue } from "react-native-reanimated";

type RingProps = {
  /** Yayın ilerlemesi (yumuşatılmış olabilir). */
  progress: DerivedValue<number>;
  /** Saniye yazısının ilerlemesi: zamanlayıcının ham değeri, ekrandaki sayaçla aynı saniyeyi gösterir. */
  textProgress?: DerivedValue<number>;
  seconds: number;
  unit: string;
  font: SkFont;
  track: string;
  fill: string;
};

export function Ring({ progress, textProgress, seconds, unit, font, track, fill }: RingProps) {
  const remaining = useDerivedValue(
    () => Math.ceil(seconds * (1 - (textProgress ?? progress).get()) - 1e-9) + " " + unit,
  );
  const x = useDerivedValue(() => -font.getTextWidth(remaining.get()) / 2);
  return (
    <Group>
      <Circle cx={33} cy={34} r={19} style="stroke" strokeWidth={3} color={track} />
      <Path
        path="M33 15 A19 19 0 1 1 33 53 A19 19 0 1 1 33 15"
        start={0}
        end={progress}
        style="stroke"
        strokeWidth={3.5}
        strokeCap="round"
        color={fill}
      />
      <Group transform={[{ translateX: 33 }, { translateY: 37 }, { scale: 9 / font.getSize() }]}>
        <Text x={x} y={0} text={remaining} font={font} color={fill} />
      </Group>
    </Group>
  );
}

type CounterProps = {
  count: DerivedValue<number | null>;
  unit: string;
  numberFont: SkFont;
  unitFont: SkFont;
  color: string;
};

export function Counter({ count, unit, numberFont, unitFont, color }: CounterProps) {
  const text = useDerivedValue(() => String(count.get() ?? ""));
  const x = useDerivedValue(() => -numberFont.getTextWidth(text.get()));
  return (
    <Group color={color}>
      <Group transform={[{ translateX: 308 }, { translateY: 43 }, { scale: 32 / numberFont.getSize() }]}>
        <Text x={x} y={0} text={text} font={numberFont} />
      </Group>
      <Group transform={[{ translateX: 306 }, { translateY: 59 }, { scale: 13 / unitFont.getSize() }]}>
        <Text x={-unitFont.getTextWidth(unit)} y={0} text={unit} font={unitFont} />
      </Group>
    </Group>
  );
}
