import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import type { Recipe } from "@/content/types";
import { tr } from "@/strings/tr";
import { ProfileDots } from "@/ui/ProfileDots";
import { colors, radius, spacing, typography } from "@/ui/theme";

interface Props {
  recipe: Recipe;
  onPress: () => void;
}

export function RecipeCard({ recipe, onPress }: Props) {
  const { profile } = recipe;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image source={recipe.photo} style={styles.photo} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.name}>{recipe.name.tr /* TODO(Task 3): loc() */}</Text>
        <View style={styles.profile}>
          <ProfileDots label={tr.profile.strength} value={profile.strength} />
          <ProfileDots label={tr.profile.sweetness} value={profile.sweetness} />
          <ProfileDots label={tr.profile.milkiness} value={profile.milkiness} />
        </View>
        <Text style={styles.difficulty}>{tr.difficulty[recipe.difficulty]}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.milk,
    borderRadius: radius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.caramel,
  },
  pressed: { opacity: 0.85 },
  photo: { width: "100%", height: 120, backgroundColor: colors.caramel },
  body: { padding: spacing.sm + 4, gap: spacing.sm },
  name: { ...typography.cardTitle, color: colors.espresso },
  profile: { gap: spacing.xs },
  difficulty: { ...typography.caption, color: colors.espresso },
});
