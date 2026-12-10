import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useRef } from "react";
import { Pressable, ScrollView, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { ShoppingList } from "@/ui/ShoppingList";
import { spacing } from "@/ui/theme";

/**
 * Alışveriş listesi ekranı: Detay'daki "Alışveriş listesini aç" bunu Detay'ın üstünde açar; geri tuşu
 * Detay'a döner, Detay açık kalır (kullanıcı kararı, 2026-12-10).
 */
export default function AlisverisScreen() {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Çift dokunmada iki kez geri gidilmesin; derin linkle açıldıysa Mutfağım açılır.
  const leaving = useRef(false);
  const goBack = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (router.canGoBack()) router.back();
    else router.replace("/mutfagim");
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl }]}
    >
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t.alisveris.back}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-back" size={24} color={c.text} />
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        {t.alisveris.title}
      </Text>
      <ShoppingList />
    </ScrollView>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingHorizontal: spacing.md, gap: spacing.lg },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: c.surface,
    elevation: 2,
  },
  pressed: { opacity: 0.85 },
  title: { ...type.display, color: c.text },
}));
