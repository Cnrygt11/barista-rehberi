import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { has, listedFor, neededFor } from "@/domain/availability";
import type { Inventory } from "@/domain/userState";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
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
    // Alınması gereken öğe (çekirdek var, değirmen yok: değirmen); sepet düğmesi onu listeler.
    const need = neededFor(inventory, itemId);
    const needName = nameOf(need);
    const hint = !owned && need !== itemId ? format(t.detay.needs, { name: needName }) : undefined;
    // Listede gerekli öğe ya da öğenin kendisi varsa eksik karşılanmıştır; düğme onu çıkarır.
    const listedId = owned ? undefined : listedFor(inventory, itemId, listedIds);
    const listed = listedId !== undefined;
    const buttonId = listedId ?? need;
    // Ekran okuyucu etiketi: ad, varsa miktar, isteğe bağlıysa belirtilir, mutfakta olup
    // olmadığı, asıl eksik başka öğeyse o ve listedeyse "listede". İsteğe bağlılık görünür
    // etiketle değil, soluk renkle belirtilir.
    const label = [
      name,
      qty,
      optional ? t.detay.optional : undefined,
      owned ? t.detay.have : t.detay.missing,
      hint,
      listed ? t.detay.listed : undefined,
    ]
      .filter((part) => part !== undefined)
      .join(", ");
    return (
      <View key={itemId} style={[styles.row, i > 0 && styles.divided]}>
        <View accessible accessibilityLabel={label} style={styles.content}>
          <CheckDot checked={owned} />
          <View style={styles.grow}>
            <Text style={[styles.name, optional && styles.muted]}>{name}</Text>
            {hint !== undefined && <Text style={styles.hint}>{hint}</Text>}
          </View>
          {qty !== undefined && <Text style={[styles.amount, optional && styles.muted]}>{qty}</Text>}
        </View>
        {!owned && (
          <Pressable
            onPress={() => onToggleListed(buttonId)}
            accessibilityRole="button"
            accessibilityLabel={`${nameOf(buttonId)}, ${listed ? t.detay.removeFromList : t.detay.addToList}`}
            android_ripple={{ color: c.track, borderless: true, radius: 22 }}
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
  // Uzun miktar ("7 g (1 tepeleme tatlı kaşığı)") ada yer bırakır ve alt satıra geçer; yoksa ad harf harf bölünür.
  amount: { ...type.label, fontFamily: FONTS.semibold, color: c.text, textAlign: "right", flexShrink: 1, maxWidth: "45%" },
  muted: { color: c.textMuted },
  hint: { ...type.label, color: c.textMuted },
  listButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  pressed: { opacity: 0.85 },
}));
