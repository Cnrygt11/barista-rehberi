import { Modal, Pressable, Text, View } from "react-native";

import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { spacing } from "@/ui/theme";

interface Props {
  visible: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm(): void;
  /** Vazgeç, karartmaya dokunma ve geri tuşu. */
  onCancel(): void;
  /** İkinci seçenek (ör. "Alışveriş listesine ekle"); verilirse düğmeler alt alta dizilir. */
  alt?: { label: string; onPress(): void };
}

/** Temaya uygun onay penceresi (Android'in varsayılan uyarı kutusu yerine). */
export function ConfirmDialog({ visible, title, confirmLabel, cancelLabel, onConfirm, onCancel, alt }: Props) {
  const styles = useStyles();
  const cancel = <Button label={cancelLabel} variant="secondary" on="surface" onPress={onCancel} fullWidth minHeight={48} />;
  const confirm = <Button label={confirmLabel} onPress={onConfirm} fullWidth minHeight={48} />;
  return (
    // Modal Android'de ayrı bir pencere açar; iki çubuk da saydam olmazsa sistem çubuklarının arkası beyaz kalır.
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.root}>
        <Pressable style={styles.backdrop} onPress={onCancel} accessible={false} />
        <View style={styles.card} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {alt ? (
            // Üç düğme yan yana sığmaz: önce ana seçenek, sonra ikincisi, en altta Vazgeç.
            <View style={styles.stack}>
              {confirm}
              <Button label={alt.label} variant="secondary" on="surface" onPress={alt.onPress} fullWidth minHeight={48} />
              {cancel}
            </View>
          ) : (
            <View style={styles.actions}>
              <View style={styles.action}>{cancel}</View>
              <View style={styles.action}>{confirm}</View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  root: { flex: 1, justifyContent: "center", padding: spacing.lg },
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(26, 17, 12, 0.6)" },
  card: { borderRadius: 24, padding: spacing.lg, gap: spacing.lg, backgroundColor: c.surface },
  title: { ...type.bodyLarge, fontFamily: type.cardTitle.fontFamily, color: c.text },
  actions: { flexDirection: "row", gap: spacing.sm },
  action: { flex: 1 },
  stack: { gap: spacing.sm },
}));
