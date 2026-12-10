import { memo, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { inventorySections } from "@/content/items";
import { RECIPES } from "@/content/recipes";
import { isMakeable } from "@/domain/availability";
import { useLang } from "@/i18n/LanguageProvider";
import { useUserStore } from "@/store/userStore";
import { useVisibleShoppingItems } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { CheckRow } from "@/ui/CheckRow";
import { Segmented } from "@/ui/Segmented";
import { ShoppingList } from "@/ui/ShoppingList";
import { spacing } from "@/ui/theme";

type Mode = "envanter" | "alisveris";

const SECTIONS = inventorySections();

export default function MutfagimScreen() {
  const { t } = useLang();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<Mode>("envanter");

  const unchecked = useVisibleShoppingItems().filter((i) => !i.checked).length;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t.mutfagim.title}
      </Text>
      <Segmented<Mode>
        label={t.mutfagim.viewLabel}
        options={[
          { value: "envanter", text: t.mutfagim.inventory },
          {
            value: "alisveris",
            text: unchecked > 0 ? format(t.mutfagim.shoppingCount, { count: unchecked }) : t.mutfagim.shopping,
          },
        ]}
        value={view}
        onChange={setView}
      />
      {view === "envanter" ? <InventoryView /> : <ShoppingList />}
    </ScrollView>
  );
}

function InventoryView() {
  const { t, loc } = useLang();
  const styles = useStyles();
  const inventory = useUserStore((s) => s.inventory);
  const toggle = useUserStore((s) => s.toggleInventory);
  const makeable = useMemo(() => RECIPES.filter((r) => isMakeable(r, inventory)).length, [inventory]);

  return (
    <>
      <View
        accessible
        accessibilityLabel={format(
          makeable === 1 ? t.mutfagim.makeableA11yOne : t.mutfagim.makeableA11y,
          { count: makeable },
        )}
        style={styles.makeable}
      >
        <Text style={styles.number}>{makeable}</Text>
        <Text style={styles.makeableText}>
          {makeable === 1 ? t.mutfagim.makeableOne : t.mutfagim.makeable}
        </Text>
      </View>
      {SECTIONS.map((section) => (
        <View key={section.key} style={styles.group}>
          <Text style={styles.heading}>{loc(section.category)}</Text>
          <View style={styles.surface}>
            {section.items.map((item, i) => (
              <InventoryRow
                key={item.id}
                id={item.id}
                label={loc(item.name)}
                checked={inventory.ids.includes(item.id)}
                onToggle={toggle}
                divided={i > 0}
              />
            ))}
          </View>
        </View>
      ))}
    </>
  );
}

/** Envanter satırı: `onToggle` depo eylemi (sabit), dokununca yalnızca değişen satır çizilir. */
const InventoryRow = memo(function InventoryRow({
  id,
  label,
  checked,
  onToggle,
  divided,
}: {
  id: string;
  label: string;
  checked: boolean;
  onToggle(id: string): void;
  divided: boolean;
}) {
  return <CheckRow label={label} checked={checked} onPress={() => onToggle(id)} divided={divided} />;
});

const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { padding: spacing.md, gap: spacing.lg },
  title: { ...type.display, color: c.text },
  makeable: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  number: { ...type.number, color: c.number },
  makeableText: { ...type.body, color: c.text },
  group: { gap: spacing.sm },
  heading: { ...type.cardTitle, color: c.text },
  surface: { borderRadius: 16, paddingHorizontal: spacing.md, backgroundColor: c.surface },
}));
