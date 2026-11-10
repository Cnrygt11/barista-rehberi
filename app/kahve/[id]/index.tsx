import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getRecipe } from "@/content/recipes";
import { tr } from "@/strings/tr";
import { MethodSelector } from "@/ui/MethodSelector";
import { ProfileDots } from "@/ui/ProfileDots";
import { RequirementList } from "@/ui/RequirementList";
import { colors, radius, spacing, typography } from "@/ui/theme";

export default function DetayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
        <Text style={styles.notFoundText}>{tr.detay.notFound}</Text>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          style={styles.backButton}
        >
          <Text style={styles.backText}>{tr.detay.back}</Text>
        </Pressable>
      </View>
    );
  }

  const method = recipe.methods.find((m) => m.id === methodId) ?? recipe.methods[0];
  const { profile } = recipe;

  return (
    <ScrollView
      testID="detay-kaydirma"
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
    >
      <Image source={recipe.photo} style={styles.photo} resizeMode="cover" />
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={tr.detay.back}
        style={[styles.backFab, { top: insets.top + spacing.sm }]}
      >
        <Ionicons name="arrow-back" size={24} color={colors.espresso} />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{recipe.name.tr /* TODO(Task 3): loc() */}</Text>
          <Text style={styles.difficulty}>{tr.difficulty[recipe.difficulty]}</Text>
        </View>
        <Text style={styles.description}>{recipe.description.tr /* TODO(Task 3): loc() */}</Text>
        <View style={styles.profile}>
          <ProfileDots label={tr.profile.strength} value={profile.strength} />
          <ProfileDots label={tr.profile.sweetness} value={profile.sweetness} />
          <ProfileDots label={tr.profile.milkiness} value={profile.milkiness} />
        </View>
        <Text style={styles.serving}>{`${tr.detay.serving}: ${recipe.servingMl} ml`}</Text>
        <MethodSelector methods={recipe.methods} selectedId={method.id} onSelect={setMethodId} />
        <RequirementList method={method} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { paddingBottom: spacing.xl },
  photo: { width: "100%", height: 260, backgroundColor: colors.caramel },
  backFab: {
    position: "absolute",
    left: spacing.md,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: colors.milk,
    elevation: 3,
    shadowColor: colors.espresso,
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  body: {
    gap: spacing.md,
    padding: spacing.md,
    marginTop: -spacing.lg,
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  name: { ...typography.title, color: colors.espresso, flexShrink: 1 },
  difficulty: { ...typography.caption, color: colors.espresso },
  description: { ...typography.body, color: colors.espresso },
  profile: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.milk,
  },
  serving: { ...typography.body, fontWeight: "600", color: colors.espresso },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.cream,
  },
  notFoundText: { ...typography.cardTitle, color: colors.espresso },
  backButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.espresso,
  },
  backText: { ...typography.body, fontWeight: "700", color: colors.milk },
});
