import { Pressable, Text, View } from "react-native";

import { remainingMs, formatClock, type TimerState } from "@/domain/timer";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  state: TimerState;
  now: number;
  onStart(): void;
  onPause(): void;
  onResume(): void;
  onReset(): void;
}

/** Adım zamanlayıcısı: durum dışarıda tutulur, burası yalnızca çizer. */
export function TimerBlock({ state, now, onStart, onPause, onResume, onReset }: Props) {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();

  const primary =
    state.status === "running"
      ? { label: t.timer.pause, onPress: onPause }
      : state.status === "paused"
        ? { label: t.timer.resume, onPress: onResume }
        : state.status === "idle"
          ? { label: t.timer.start, onPress: onStart }
          : null;

  return (
    <View style={styles.block}>
      <Text style={styles.time}>
        {state.status === "done" ? t.timer.done : formatClock(remainingMs(state, now))}
      </Text>
      <View style={styles.actions}>
        {primary && (
          <Pressable
            onPress={primary.onPress}
            accessibilityRole="button"
            android_ripple={{ color: c.track }}
            style={({ pressed }) => [styles.pill, styles.primary, pressed && styles.pressed]}
          >
            <Text style={[styles.label, styles.primaryText]}>{primary.label}</Text>
          </Pressable>
        )}
        {state.status !== "idle" && (
          <Pressable
            onPress={onReset}
            accessibilityRole="button"
            android_ripple={{ color: c.textMuted }}
            style={({ pressed }) => [styles.pill, styles.secondary, pressed && styles.pressed]}
          >
            <Text style={[styles.label, styles.secondaryText]}>{t.timer.reset}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  block: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 16,
    backgroundColor: c.surface,
  },
  time: { ...type.number, color: c.number },
  actions: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  pill: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    overflow: "hidden",
  },
  primary: { backgroundColor: c.selected },
  secondary: { backgroundColor: c.track },
  pressed: { opacity: 0.85 },
  label: { ...type.label },
  primaryText: { color: c.onSelected },
  secondaryText: { color: c.text },
}));
