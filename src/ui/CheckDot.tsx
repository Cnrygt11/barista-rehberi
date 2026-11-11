import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { makeStyles } from "@/theme/ThemeProvider";
import { colors } from "@/ui/theme";

const SIZE = 24;

/**
 * "Mutfağında var" dairesi. Kenarlık yok: işaretsiz hâli `track` dolgusu,
 * işaretli hâli yeşil zemin üzerinde espresso ✓ (iki temada aynı, ~5:1).
 * Erişilebilirlik bilgisini satır taşır.
 */
export function CheckDot({ checked }: { checked: boolean }) {
  const styles = useStyles();
  return (
    <View
      style={[styles.dot, checked && styles.checked]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {checked && <Ionicons name="checkmark" size={16} color={colors.espresso} />}
    </View>
  );
}

const useStyles = makeStyles(({ c }) => ({
  dot: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.track,
  },
  checked: { backgroundColor: colors.accent },
}));
