import { Text, View } from "react-native";

import type { Level } from "@/content/types";
import { makeStyles } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

const SEGMENT_COUNT = 3;

interface Props {
  label: string;
  value: Level;
}

/** Etiket ve 3 bölmeli çubuk. Dolu bölmeler meterFill, boşlar track renginde. */
export function ProfileMeter({ label, value }: Props) {
  const styles = useStyles();
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${label}: ${value}/${SEGMENT_COUNT}`}
    >
      <Text style={styles.label}>{label}</Text>
      <View style={styles.bar}>
        {Array.from({ length: SEGMENT_COUNT }, (_, i) => (
          <View
            key={i}
            testID="meter-segment"
            style={[styles.segment, i < value && styles.filled]}
          />
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: { ...type.caption, color: c.text, flex: 1 },
  bar: { flexDirection: "row", gap: spacing.xs },
  segment: { width: 14, height: 6, borderRadius: 3, backgroundColor: c.track },
  filled: { backgroundColor: c.meterFill },
}));
