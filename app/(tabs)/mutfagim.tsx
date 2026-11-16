import { useLocalSearchParams, useNavigation } from "expo-router";
import { memo, useEffect, useMemo, useState } from "react";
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
import { Button } from "@/ui/Button";
import { CheckRow } from "@/ui/CheckRow";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { Segmented } from "@/ui/Segmented";
import { spacing } from "@/ui/theme";

type Mode = "envanter" | "alisveris";

const SECTIONS = inventorySections();

export default function MutfagimScreen() {
  const { t } = useLang();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<{ setParams(params: { gorunum?: string }): void }>();
  const { gorunum } = useLocalSearchParams<{ gorunum?: string }>();
  const [view, setView] = useState<Mode>(gorunum === "alisveris" ? "alisveris" : "envanter");
  // Sekme açıkken "Alışveriş listesini aç" ile gelinirse de doğru görünüm açılır. Parametre
  // uygulanınca temizlenir: aynı parametreyle tekrar gelmek de görünümü değiştirsin.
  useEffect(() => {
    if (gorunum !== "alisveris") return;
    setView("alisveris");
    // Ekranın kendi navigation nesnesi: kök yönlendirici ilk karede henüz hazır değil.
    navigation.setParams({ gorunum: undefined });
  }, [gorunum, navigation]);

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
      {view === "envanter" ? <InventoryView /> : <ShoppingView />}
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

function ShoppingView() {
  const { t, loc } = useLang();
  const styles = useStyles();
  const items = useVisibleShoppingItems();
  const toggleChecked = useUserStore((s) => s.toggleChecked);
  const moveCheckedToInventory = useUserStore((s) => s.moveCheckedToInventory);
  const clearChecked = useUserStore((s) => s.clearChecked);
  const [pending, setPending] = useState<"send" | "remove" | null>(null);

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>{t.mutfagim.emptyTitle}</Text>
        <Text style={styles.emptyBody}>{t.mutfagim.emptyBody}</Text>
      </View>
    );
  }

  const checkedCount = items.filter((i) => i.checked).length;
  // Yanlışlıkla basmaya karşı iki toplu işlem de önce onay ister; "Vazgeç", karartma ya da geri tuşu hiçbir şeyi
  // değiştirmez.
  const dialog =
    pending === "send"
      ? { title: t.mutfagim.confirmSend, yes: t.mutfagim.confirmSendYes, run: moveCheckedToInventory }
      : { title: t.mutfagim.confirmRemove, yes: t.mutfagim.confirmRemoveYes, run: clearChecked };

  return (
    <>
      <View style={styles.surface}>
        {items.map(({ itemId, checked }, i) => {
          const item = getItem(itemId);
          const name = item ? loc(item.name) : itemId;
          return (
            <CheckRow
              key={itemId}
              label={name}
              checked={checked}
              onPress={() => toggleChecked(itemId)}
              divided={i > 0}
            />
          );
        })}
      </View>
      {checkedCount > 0 && (
        <View style={styles.actions}>
          <Button
            label={t.mutfagim.sendChecked}
            onPress={() => setPending("send")}
            fullWidth
          />
          <Button
            label={t.mutfagim.removeChecked}
            variant="secondary"
            onPress={() => setPending("remove")}
            fullWidth
          />
        </View>
      )}
      <ConfirmDialog
        visible={pending !== null}
        title={format(checkedCount === 1 ? dialog.title.one : dialog.title.other, { n: checkedCount })}
        confirmLabel={dialog.yes}
        cancelLabel={t.mutfagim.confirmCancel}
        onConfirm={() => {
          setPending(null);
          dialog.run();
        }}
        onCancel={() => setPending(null)}
      />
    </>
  );
}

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
  actions: { gap: spacing.sm },
  empty: { gap: spacing.sm },
  emptyTitle: { ...type.displaySmall, color: c.text },
  emptyBody: { ...type.body, color: c.textMuted },
}));
