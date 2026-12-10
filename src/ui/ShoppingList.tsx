import { useState } from "react";
import { Text, View } from "react-native";

import { getItem } from "@/content/items";
import { useLang } from "@/i18n/LanguageProvider";
import { useUserStore } from "@/store/userStore";
import { useVisibleShoppingItems } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { CheckRow } from "@/ui/CheckRow";
import { ConfirmDialog } from "@/ui/ConfirmDialog";
import { spacing } from "@/ui/theme";

/** Alışveriş listesi: Mutfağım'ın Alışveriş görünümü ve Detay'dan açılan liste ekranı aynı bileşen. */
export function ShoppingList() {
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
  surface: { borderRadius: 16, paddingHorizontal: spacing.md, backgroundColor: c.surface },
  actions: { gap: spacing.sm },
  empty: { gap: spacing.sm },
  emptyTitle: { ...type.displaySmall, color: c.text },
  emptyBody: { ...type.body, color: c.textMuted },
}));
