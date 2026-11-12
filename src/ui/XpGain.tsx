import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import type { Gains } from "@/domain/gains";
import { levelFor } from "@/domain/progression";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { BadgeCard } from "@/ui/BadgeCard";
import { spacing } from "@/ui/theme";
import { XpBar } from "@/ui/XpBar";

const COUNT_MS = 800;
const COUNT_STEPS = 30;
const BAR_MS = 600; // XpBar'ın dolma süresi
const REVEAL_MS = 900;
const BADGE_GAP_MS = 150;

interface Props {
  gains: Gains;
  reduceMotion: boolean;
}

/** Kapanış ekranında kazanılan XP, çubuk, level şeridi ve yeni rozetler (spec §8.1). */
export function XpGain({ gains, reduceMotion }: Props) {
  const { t, loc } = useLang();
  const styles = useStyles();
  const { xp, bonus, fromXp, toXp, levelUp, newBadges } = gains;

  const [shownXp, setShownXp] = useState(reduceMotion ? xp : 0);
  // Çubuk aşaması: "old" eski levelde, "new" yeni levelde (değer karşılaştırması tam eşikte yanılır).
  const [bar, setBar] = useState(() =>
    reduceMotion ? { xp: toXp, phase: "new" as const } : { xp: fromXp, phase: "old" as "old" | "new" },
  );

  // Sayaç: en fazla COUNT_STEPS güncellemeyle 0'dan xp'ye.
  useEffect(() => {
    if (reduceMotion) return;
    let step = 0;
    const id = setInterval(() => {
      step += 1;
      setShownXp(Math.round((xp * step) / COUNT_STEPS));
      if (step >= COUNT_STEPS) clearInterval(id);
    }, COUNT_MS / COUNT_STEPS);
    return () => clearInterval(id);
  }, [xp, reduceMotion]);

  // Çubuk: level atlandıysa önce eski levelin sonuna, ardından yeni levelde toXp'ye.
  useEffect(() => {
    if (reduceMotion || levelUp === null) {
      setBar({ xp: toXp, phase: "new" });
      return;
    }
    setBar({ xp: levelFor(fromXp).ceil, phase: "old" });
    const id = setTimeout(() => setBar({ xp: toXp, phase: "new" }), BAR_MS);
    return () => clearTimeout(id);
  }, [fromXp, toXp, levelUp, reduceMotion]);

  const barLevel = bar.phase === "old" ? levelFor(fromXp) : levelFor(toXp);
  const enter = (delay: number) => (reduceMotion ? undefined : FadeInDown.delay(delay));

  const announcement = [
    format(t.bitis.a11yXp, { xp }),
    levelUp && format(t.bitis.a11yLevel, { level: levelUp.level, title: loc(levelUp.title) }),
    newBadges.length > 0 &&
      format(newBadges.length === 1 ? t.bitis.a11yBadges : t.bitis.a11yBadgesMany, {
        names: newBadges.map((b) => loc(b.name)).join(", "),
      }),
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <View style={styles.wrap} accessible accessibilityLabel={announcement}>
      <View style={styles.gainRow}>
        <Text style={styles.xp}>{format(t.bitis.xp, { xp: shownXp })}</Text>
        {bonus && <Text style={styles.bonus}>{t.bitis.bonus}</Text>}
      </View>
      <View style={styles.barBlock}>
        <XpBar xp={bar.xp} level={barLevel} accessible={false} />
        <Text style={styles.level}>{format(t.ilerleme.level, { level: barLevel.level })}</Text>
      </View>
      {levelUp && (
        <Animated.View entering={enter(REVEAL_MS)} style={styles.levelBand}>
          <Text style={styles.levelBandText}>
            {format(t.bitis.levelUp, { level: levelUp.level, title: loc(levelUp.title) })}
          </Text>
        </Animated.View>
      )}
      {newBadges.length > 0 && (
        <View style={styles.badges}>
          <Text style={styles.badgesTitle}>
            {newBadges.length === 1 ? t.bitis.newBadge : t.bitis.newBadgeMany}
          </Text>
          {newBadges.map((badge, i) => (
            <Animated.View key={badge.id} entering={enter(REVEAL_MS + BADGE_GAP_MS * (i + 1))}>
              <BadgeCard badge={badge} earned accessible={false} />
            </Animated.View>
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  wrap: { alignSelf: "stretch", gap: spacing.md },
  gainRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "center", gap: spacing.sm },
  xp: { ...type.hero, color: c.number },
  bonus: { ...type.cardTitle, color: c.textMuted },
  barBlock: { gap: spacing.xs },
  level: { ...type.caption, color: c.textMuted, textAlign: "right" },
  levelBand: { padding: spacing.md, borderRadius: 20, backgroundColor: c.selected },
  levelBandText: { ...type.displaySmall, color: c.onSelected, textAlign: "center" },
  badges: { gap: spacing.sm },
  badgesTitle: { ...type.cardTitle, color: c.text },
}));
