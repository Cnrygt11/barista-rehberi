import { Ionicons } from "@expo/vector-icons";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getRecipe } from "@/content/recipes";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { MethodSelector } from "@/ui/MethodSelector";
import { ProfileMeter } from "@/ui/ProfileMeter";
import { RequirementList } from "@/ui/RequirementList";
import { spacing } from "@/ui/theme";

export default function DetayScreen() {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = getRecipe(String(id));
  // Hook, bilinmeyen id için yapılan erken return'den önce çağrılır.
  const [methodId, setMethodId] = useState(recipe?.methods[0]?.id ?? "");

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (!recipe) {
    return (
      <View
        testID="detay-bulunamadi"
        style={[styles.notFound, { paddingTop: insets.top + spacing.lg }]}
      >
        <Text style={styles.notFoundText}>{t.detay.notFound}</Text>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          android_ripple={{ color: c.textMuted }}
          style={({ pressed }) => [styles.notFoundButton, pressed && styles.pressed]}
        >
          <Text style={styles.notFoundButtonText}>{t.detay.back}</Text>
        </Pressable>
      </View>
    );
  }

  const method = recipe.methods.find((m) => m.id === methodId) ?? recipe.methods[0];
  const { profile } = recipe;

  return (
    <ScrollView testID="detay-kaydirma" style={styles.screen} contentContainerStyle={styles.content}>
      {/* Fotoğraf durum çubuğunun altına uzanır; ikonlar yalnızca bu ekran odaktayken açık renk. */}
      {focused && <StatusBar style="light" />}
      <Image source={recipe.photo} style={styles.photo} resizeMode="cover" />
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t.detay.back}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [
          styles.backFab,
          { top: insets.top + spacing.sm },
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="arrow-back" size={24} color={c.text} />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.intro}>
          <Text style={styles.name}>{loc(recipe.name)}</Text>
          <Text style={styles.description}>{loc(recipe.description)}</Text>
        </View>
        <View style={styles.stats}>
          <View>
            <Text style={styles.number}>{recipe.servingMl}</Text>
            <Text style={styles.statLabel}>{t.detay.servingUnit}</Text>
          </View>
          <View>
            <Text style={styles.number}>{t.difficulty[recipe.difficulty]}</Text>
            <Text style={styles.statLabel}>{t.detay.difficulty}</Text>
          </View>
        </View>
        <View style={styles.profile}>
          <ProfileMeter label={t.profile.strength} value={profile.strength} />
          <ProfileMeter label={t.profile.sweetness} value={profile.sweetness} />
          <ProfileMeter label={t.profile.milkiness} value={profile.milkiness} />
        </View>
        <MethodSelector methods={recipe.methods} selectedId={method.id} onSelect={setMethodId} />
        <RequirementList method={method} />
        <Pressable
          onPress={() =>
            router.push({ pathname: "/kahve/[id]/adim", params: { id: recipe.id, yontem: method.id } })
          }
          accessibilityRole="button"
          android_ripple={{ color: c.textMuted }}
          style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}
        >
          <Text style={styles.startButtonText}>{t.detay.start}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// Fotoğraf kenardan kenara ve köşesiz; ekrandaki tek yükselti geri butonundadır.
const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: spacing.xl },
  photo: { width: "100%", height: 280, backgroundColor: c.track },
  backFab: {
    position: "absolute",
    left: spacing.md,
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
  body: { gap: spacing.lg, paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  intro: { gap: spacing.sm },
  name: { ...type.hero, color: c.text },
  description: { ...type.body, color: c.textMuted },
  stats: { flexDirection: "row", gap: spacing.xl },
  number: { ...type.numberSmall, color: c.number },
  statLabel: { ...type.label, color: c.textMuted },
  profile: { gap: spacing.sm },
  notFound: {
    flex: 1,
    alignItems: "flex-start",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: c.bg,
  },
  notFoundText: { ...type.displaySmall, color: c.text },
  notFoundButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: c.selected,
  },
  notFoundButtonText: { ...type.cardTitle, color: c.onSelected },
  startButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: c.selected,
  },
  startButtonText: { ...type.cardTitle, color: c.onSelected },
}));
