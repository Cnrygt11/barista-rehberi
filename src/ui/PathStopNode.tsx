import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import type { Recipe } from "@/content/types";
import type { StopStatus } from "@/domain/path";
import type { LocalizedText } from "@/i18n/lang";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { PATH_NODE, PATH_NODE_NEXT } from "@/ui/pathLayout";
import { spacing } from "@/ui/theme";

const LABEL_W = 156;

interface Props {
  recipe: Recipe;
  number: number;
  skill: LocalizedText;
  status: StopStatus;
  x: number;
  y: number;
  /** Sabit açıcı (memo'lu düğüm yalnızca kendi verisi değişince çizilir). */
  onOpen(id: string): void;
}

/** Yol durağı: yuvarlak fotoğraf, altında ad ve beceri. Durum biçimle de ayrılır (işaret, halka, solukluk). */
export const PathStopNode = memo(function PathStopNode({ recipe, number, skill, status, x, y, onOpen }: Props) {
  const { t, loc } = useLang();
  const { c, scheme } = useTheme();
  const styles = useStyles();
  const isNext = status === "next";
  const size = isNext ? PATH_NODE_NEXT : PATH_NODE;
  const name = loc(recipe.name);
  const skillText = loc(skill);
  const state =
    status === "done" ? t.yol.stepDone : status === "skipped" ? t.yol.skippedLabel : isNext ? t.yol.nextA11y : null;
  const label = [`${number}. ${name}`, skillText, state, isNext && t.yol.bonus].filter(Boolean).join(", ");

  return (
    <Pressable
      testID={`yol-durak-${recipe.id}`}
      onPress={() => onOpen(recipe.id)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.wrap,
        { left: x - LABEL_W / 2, top: y - size / 2 - (isNext ? 22 : 0) },
        status === "skipped" && styles.skipped,
        pressed && styles.pressed,
      ]}
    >
      {isNext && <Text style={[styles.nextLabel, scheme === "light" && { color: c.text }]}>{t.yol.next}</Text>}
      <View style={[styles.photoRing, { width: size, height: size, borderRadius: size / 2 }, isNext && styles.ringNext]}>
        <Image source={recipe.photo} style={styles.photo} contentFit="cover" cachePolicy="memory-disk" recyclingKey={recipe.id} />
      </View>
      {status === "done" && (
        <View style={[styles.badge, { top: size - 22 }]}>
          <Ionicons name="checkmark" size={14} color={c.onSelected} />
        </View>
      )}
      <Text style={styles.name} numberOfLines={2}>
        <Text style={styles.number}>{number}-</Text>
        {name}
      </Text>
      <Text style={styles.skill} numberOfLines={2}>
        {status === "skipped" ? `${skillText} · ${t.yol.skippedLabel}` : skillText}
      </Text>
      {isNext && <Text style={styles.bonus}>{t.yol.bonus}</Text>}
    </Pressable>
  );
});

const useStyles = makeStyles(({ c, type }) => ({
  wrap: { position: "absolute", width: LABEL_W, alignItems: "center", gap: 2 },
  pressed: { opacity: 0.85 },
  skipped: { opacity: 0.5 },
  photoRing: { overflow: "hidden", borderWidth: 3, borderColor: c.surface, backgroundColor: c.track },
  ringNext: { borderWidth: 4, borderColor: c.accent },
  photo: { width: "100%", height: "100%" },
  badge: {
    position: "absolute",
    right: LABEL_W / 2 - PATH_NODE / 2 - 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.number,
  },
  nextLabel: { ...type.caption, color: c.accent, marginBottom: spacing.xs },
  name: { ...type.cardTitle, color: c.text, marginTop: spacing.xs, textAlign: "center" },
  number: { ...type.cardTitle, color: c.textMuted },
  skill: { ...type.caption, color: c.textMuted, textAlign: "center" },
  bonus: { ...type.caption, color: c.number, textAlign: "center" },
}));
