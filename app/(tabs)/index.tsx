import { StyleSheet, Text, View } from "react-native";

import { tr } from "@/strings/tr";
import { colors, spacing } from "@/ui/theme";

export default function KesfetScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{tr.tabs.kesfet}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "700", color: colors.espresso },
});
