import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";

import { useReduceMotion } from "@/animation/reducedMotion";
import type { LevelInfo } from "@/domain/progression";
import { makeStyles } from "@/theme/ThemeProvider";

/** Çubuğun dolma süresi; kapanış ekranı level atlamasını buna göre sıralar. */
export const XP_BAR_MS = 600;

interface Props {
  xp: number;
  level: LevelInfo;
  /** false: kendi etiketi olan bir grubun içinde, ekran okuyucu ayrıca odaklanmaz. */
  accessible?: boolean;
}

/** Level aralığında XP çubuğu. Değer değişince dolar; level değişince sıfırdan başlar. */
export function XpBar({ xp, level, accessible = true }: Props) {
  const styles = useStyles();
  const reduce = useReduceMotion();
  const fraction = Math.min(1, Math.max(0, (xp - level.floor) / (level.ceil - level.floor)));
  const progress = useSharedValue(fraction);
  const shownLevel = useRef(level.level);

  useEffect(() => {
    const levelChanged = shownLevel.current !== level.level;
    shownLevel.current = level.level;
    if (reduce) progress.value = fraction;
    else if (levelChanged) {
      progress.value = withSequence(withTiming(0, { duration: 0 }), withTiming(fraction, { duration: XP_BAR_MS }));
    } else progress.value = withTiming(fraction, { duration: XP_BAR_MS });
  }, [fraction, level.level, reduce, progress]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View
      style={styles.track}
      accessible={accessible}
      accessibilityRole={accessible ? "progressbar" : undefined}
      accessibilityValue={accessible ? { min: level.floor, max: level.ceil, now: xp } : undefined}
    >
      <Animated.View style={[styles.fill, fill]} />
    </View>
  );
}

const useStyles = makeStyles(({ c }) => ({
  track: { height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: c.track },
  fill: { height: "100%", borderRadius: 5, backgroundColor: c.number },
}));
