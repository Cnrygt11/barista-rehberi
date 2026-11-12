import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { has } from "@/domain/availability";
import type { Inventory } from "@/domain/userState";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { FONTS } from "@/theme/typography";
import { CheckDot } from "@/ui/CheckDot";
import { spacing } from "@/ui/theme";

interface Props {
  method: Method;
  inventory: Inventory;
  /** Alışveriş listesindeki öğe id'leri. */
  listedIds: readonly string[];
  /** Eksik bir öğeyi listeye ekler ya da listeden çıkarır. */
  onToggleListed(itemId: string): void;
}

type Row = { itemId: string; optional?: boolean; qty?: string };

export function RequirementList({ method, inventory, listedIds, onToggleListed }: Props) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  // Sözlükte olmayan id'de ham id gösterilir; doğrulayıcı bunu zaten hata sayar.
  const nameOf = (id: string) => {
    const item = getItem(id);
    return item ? loc(item.name) : id;
  };

  // Satır: etiketli içerik (daire, ad, miktar) ve mutfakta yoksa yanında sepet düğmesi.
  // Düğme ayrı kardeş öğedir; içeriğin içinde olsaydı ekran okuyucudan gizlenirdi.
  const renderRow = ({ itemId, optional, qty }: Row, i: number) => {
    const name = nameOf(itemId);
    const owned = has(inventory, itemId);
    const listed = !owned && listedIds.includes(itemId);
    // Ekran okuyucu etiketi: ad, varsa miktar, isteğe bağlıysa belirtilir, mutfakta olup
    // olmadığı ve listedeyse "listede". İsteğe bağlılık görünür etiketle değil, soluk renkle belirtilir.
    const label = [
      name,
      qty,
      optional ? t.detay.optional : undefined,
      owned ? t.detay.have : t.detay.missing,
      listed ? t.detay.listed : undefined,
    ]
      .filter((part) => part !== undefined)
      .join(", ");
    return (
      <View key={itemId} style={[styles.row, i > 0 && styles.divided]}>
        <View accessible accessibilityLabel={label} style={styles.content}>
          <CheckDot checked={owned} />
          <Text style={[styles.name, styles.grow, optional && styles.muted]}>{name}</Text>
          {qty !== undefined && <Text style={[styles.amount, optional && styles.muted]}>{qty}</Text>}
        </View>
        {!owned && (
          <Pressable
            onPress={() => onToggleListed(itemId)}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${listed ? t.detay.removeFromList : t.detay.addToList}`}
            accessibilityState={{ selected: listed }}
            android_ripple={{ color: c.track, borderless: true, radius: 22 }}
            hitSlop={4}
            style={({ pressed }) => [styles.listButton, pressed && styles.pressed]}
          >
            <Ionicons
              name={listed ? "basket" : "basket-outline"}
              size={22}
              color={listed ? c.selected : c.textMuted}
            />
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.equipment}</Text>
        <View style={styles.surface}>{method.equipment.map((entry, i) => renderRow(entry, i))}</View>
      </View>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.ingredients}</Text>
        <View style={styles.surface}>
          {method.ingredients.map(({ itemId, amount, optional }, i) =>
            renderRow({ itemId, optional, qty: loc(amount) }, i),
          )}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  wrap: { gap: spacing.lg },
  group: { gap: spacing.sm },
  heading: { ...type.cardTitle, color: c.text },
  surface: { borderRadius: 16, paddingHorizontal: spacing.md, backgroundColor: c.surface },
  row: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  divided: { borderTopWidth: 1, borderTopColor: c.divider },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  name: { ...type.body, color: c.text, flexShrink: 1 },
  grow: { flex: 1 },
  amount: { ...type.label, fontFamily: FONTS.semibold, color: c.text, textAlign: "right" },
  muted: { color: c.textMuted },
  listButton: {
    width: 44,
    height: 44,
    marginRight: -spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  pressed: { opacity: 0.85 },
}));
