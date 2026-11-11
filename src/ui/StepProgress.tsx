import { View } from "react-native";

import { makeStyles } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  count: number;
  index: number;
}

/**
 * Adım ilerlemesi: geçilen adımlar meterFill, şimdiki adım uzun hap, kalanlar track.
 * Yalnızca görseldir; ekran okuyucu adım numarasını okur.
 */
export function StepProgress({ count, index }: Props) {
  const styles = useStyles();
  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          testID="step-segment"
          style={[styles.segment, i <= index && styles.filled, i === index && styles.current]}
        />
      ))}
    </View>
  );
}

const useStyles = makeStyles(({ c }) => ({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  segment: { width: 8, height: 6, borderRadius: 999, backgroundColor: c.track },
  filled: { backgroundColor: c.meterFill },
  current: { width: 28 },
}));
