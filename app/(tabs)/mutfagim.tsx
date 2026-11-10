import { StyleSheet, Text, View } from "react-native";

import { tr } from "@/strings/tr";
import { colors, spacing } from "@/ui/theme";

export default function MutfagimScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{tr.common.comingSoon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 18, color: colors.espresso },
});
