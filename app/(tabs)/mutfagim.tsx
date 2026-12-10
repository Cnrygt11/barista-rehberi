import { memo, useCallback, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getItem, inventorySections } from "@/content/items";
import { RECIPES } from "@/content/recipes";
import { isMakeable } from "@/domain/availability";
import { useLang } from "@/i18n/LanguageProvider";
import { useUserStore } from "@/store/userStore";
import { useVisibleShoppingItems } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { CheckRow } from "@/ui/CheckRow";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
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
  const addMissing = useUserStore((s) => s.addMissing);
  const removeFromList = useUserStore((s) => s.removeFromList);
  const listedIds = useUserStore((s) => s.shoppingList.items);
  const makeable = useMemo(() => RECIPES.filter((r) => isMakeable(r, inventory)).length, [inventory]);
  // Dokunulan öğe (kullanıcı kararı, 2026-12-10): mutfakta yoksa "nereye eklensin?", varsa çıkarma onayı.
  // Sabit geri çağrı: pencere açılınca memo'lu satırlar yeniden çizilmez.
  const [picked, setPicked] = useState<string | null>(null);
  const pick = useCallback((id: string) => setPicked(id), []);
  const close = () => setPicked(null);
  const pickedItem = picked !== null ? getItem(picked) : undefined;
  const pickedName = pickedItem ? loc(pickedItem.name) : "";
  const pickedOwned = picked !== null && inventory.ids.includes(picked);
  const pickedListed = picked !== null && listedIds.some((i) => i.itemId === picked);
  const run = (action: () => void) => () => {
    close();
    action();
  };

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
                hint={inventory.ids.includes(item.id) ? t.mutfagim.ownedHint : t.mutfagim.addHint}
                onToggle={pick}
                divided={i > 0}
              />
            ))}
          </View>
        </View>
      ))}
      <ConfirmDialog
        visible={picked !== null}
        title={format(pickedOwned ? t.mutfagim.removeItem : t.mutfagim.addWhere, { name: pickedName })}
        confirmLabel={pickedOwned ? t.mutfagim.removeItemYes : t.mutfagim.addToKitchen}
        cancelLabel={t.mutfagim.confirmCancel}
        onConfirm={run(() => {
          if (picked === null) return;
          // Pencere açıkken mutfak değiştiyse (geç yükleme) düğmenin söylemediği şey yapılmaz.
          if (useUserStore.getState().inventory.ids.includes(picked) === pickedOwned) toggle(picked);
          // Listedeki öğe mutfağa eklenince alınmış sayılır, listeden düşer (inceleme, Claude'un kararı).
          if (!pickedOwned && pickedListed) removeFromList(picked);
        })}
        onCancel={close}
        alt={
          !pickedOwned && !pickedListed
            ? { label: t.mutfagim.addToShopping, onPress: run(() => picked !== null && addMissing([picked])) }
            : undefined
        }
      />
    </>
  );
}

/** Envanter satırı: `onToggle` depo eylemi (sabit), dokununca yalnızca değişen satır çizilir. */
const InventoryRow = memo(function InventoryRow({
  id,
  label,
  checked,
  hint,
  onToggle,
  divided,
}: {
  id: string;
  label: string;
  checked: boolean;
  hint: string;
  onToggle(id: string): void;
  divided: boolean;
}) {
  return <CheckRow label={label} checked={checked} accessibilityHint={hint} onPress={() => onToggle(id)} divided={divided} />;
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
