import { Ionicons } from "@expo/vector-icons";
import { Pressable, TextInput, View } from "react-native";

import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  value: string;
  onChange(text: string): void;
  /** Hem yer tutucu hem ekran okuyucu etiketi. */
  placeholder: string;
  clearLabel: string;
}

/** Keşfet'in arama kutusu: büyüteç, metin alanı ve doluyken temizle düğmesi. */
export function SearchBox({ value, onChange, placeholder, clearLabel }: Props) {
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Ionicons name="search" size={20} color={c.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        cursorColor={c.text}
        selectionColor={c.track}
        accessibilityLabel={placeholder}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChange("")}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          android_ripple={{ color: c.track, borderless: true, radius: 22 }}
          style={styles.clear}
        >
          <Ionicons name="close-circle" size={20} color={c.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  box: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: 16,
    backgroundColor: c.surface,
  },
  input: { ...type.body, flex: 1, color: c.text, paddingVertical: spacing.sm },
  clear: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
}));
