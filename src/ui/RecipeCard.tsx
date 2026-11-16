import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import type { Recipe } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { ProfileMeter } from "@/ui/ProfileMeter";
import { stepsText } from "@/ui/stepsText";
import { spacing } from "@/ui/theme";

interface Props {
  recipe: Recipe;
  /** Kart açılır; ekranın sabit geri çağrısı (memo'lu kart yalnızca kendi verisi değişince çizilir). */
  onOpen(id: string): void;
  /** Kahve en az bir kez yapıldı: fotoğraf köşesinde ✓. */
  done: boolean;
  /** Detay'ın açılışta seçeceği yöntemin adım sayısı (ekran hesaplar; kart memo'lu kalır). */
  steps: number;
}

export const RecipeCard = memo(function RecipeCard({ recipe, onOpen, done, steps }: Props) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const { profile } = recipe;
  const stepsLabel = stepsText(t, steps);
  // Ekran okuyucu etiketi açıkça kurulur: yapılmış kartta da ayrıntılar okunur, "yapıldı" sona eklenir.
  const meter = (label: string, value: number) => `${label}: ${value}/3`;
  const label = [
    loc(recipe.name),
    stepsLabel,
    `${recipe.servingMl} ml`,
    recipe.category === "kahve" && meter(t.profile.strength, profile.strength),
    meter(t.profile.sweetness, profile.sweetness),
    meter(t.profile.milkiness, profile.milkiness),
    done && t.kesfet.done,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <Pressable
      onPress={() => onOpen(recipe.id)}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: c.track }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View>
        {/* expo-image 800 px fotoğrafı kutu boyutuna küçültür (allowDownscaling varsayılan). */}
        <Image
          source={recipe.photo}
          style={styles.photo}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={recipe.id}
        />
        {done && (
          <View testID="kart-yapildi" style={styles.done}>
            <Ionicons name="checkmark" size={16} color={c.onSelected} />
          </View>
        )}
      </View>
      <View style={styles.body}>
        <View>
          <Text style={styles.name}>{loc(recipe.name)}</Text>
          <Text style={styles.steps}>{stepsLabel}</Text>
        </View>
        <View style={styles.serving}>
          <Text style={styles.number}>{recipe.servingMl}</Text>
          <Text style={styles.unit}>ml</Text>
        </View>
        <View style={styles.profile}>
          {/* Sertlik kahve sertliğidir: kahvesiz içecekte gösterilmez. */}
          {recipe.category === "kahve" && <ProfileMeter label={t.profile.strength} value={profile.strength} />}
          <ProfileMeter label={t.profile.sweetness} value={profile.sweetness} />
          <ProfileMeter label={t.profile.milkiness} value={profile.milkiness} />
        </View>
      </View>
    </Pressable>
  );
});

// Fotoğraf kartın içine 8 birim gömülür; kart köşesi 20, fotoğraf köşesi 14.
const useStyles = makeStyles(({ c, type }) => ({
  card: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: c.surface,
  },
  pressed: { opacity: 0.85 },
  photo: { width: "100%", height: 110, borderRadius: 14, backgroundColor: c.track },
  done: {
    position: "absolute",
    top: spacing.xs,
    right: spacing.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.accent,
  },
  body: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  name: { ...type.cardTitle, color: c.text },
  steps: { ...type.caption, color: c.textMuted },
  serving: { flexDirection: "row", alignItems: "baseline", gap: spacing.xs },
  number: { ...type.number, color: c.number },
  unit: { ...type.unit, color: c.number },
  profile: { gap: spacing.xs },
}));
