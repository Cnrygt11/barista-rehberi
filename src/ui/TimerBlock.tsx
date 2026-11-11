import { Text, View } from "react-native";

import { remainingMs, formatClock, type TimerState } from "@/domain/timer";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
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
          <Button label={primary.label} onPress={primary.onPress} compact />
        )}
        {state.status !== "idle" && (
          <Button label={t.timer.reset} onPress={onReset} variant="secondary" on="surface" compact />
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
}));
