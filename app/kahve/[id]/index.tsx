import { Ionicons } from "@expo/vector-icons";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { Image } from "expo-image";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getRecipe } from "@/content/recipes";
import { aromaMakeable, defaultAroma, resolveMethod, sweetnessOf } from "@/domain/aroma";
import { bestMethod, listedFor, missingEntries, neededFor } from "@/domain/availability";
import { useLang } from "@/i18n/LanguageProvider";
import { useUserStore } from "@/store/userStore";
import { useVisibleShoppingItems } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { AromaSelector } from "@/ui/AromaSelector";
import { Button } from "@/ui/Button";
import { MethodSelector } from "@/ui/MethodSelector";
import { NotFound } from "@/ui/NotFound";
import { ProfileMeter } from "@/ui/ProfileMeter";
import { RequirementList } from "@/ui/RequirementList";
import { stepsUnit } from "@/ui/stepsText";
import { spacing } from "@/ui/theme";
import { useOpenOnce } from "@/ui/useOpenOnce";

export default function DetayScreen() {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { id, aroma } = useLocalSearchParams<{ id: string; aroma?: string }>();
  const recipe = getRecipe(String(id));
  const inventory = useUserStore((s) => s.inventory);
  const shoppingItems = useVisibleShoppingItems();
  const addMissing = useUserStore((s) => s.addMissing);
  const removeFromList = useUserStore((s) => s.removeFromList);
  const favorite = useUserStore((s) => s.favorites.ids.includes(String(id)));
  const toggleFavorite = useUserStore((s) => s.toggleFavorite);
  // Hook'lar, bilinmeyen id için yapılan erken return'den önce çağrılır.
  // Bir eksikle kartının önerdiği aroma geçerliyse onunla açılır. Diğer girişlerde mutfak belirler.
  const [aromaId, setAromaId] = useState(() => {
    if (!recipe) return undefined;
    return recipe.aromas?.find((a) => a.id === aroma)?.id ?? defaultAroma(recipe, inventory);
  });
  const [methodId, setMethodId] = useState(() => (recipe ? bestMethod(recipe, inventory, aromaId).id : ""));
  const openList = useOpenOnce(useCallback(() => router.push("/alisveris"), [router]));
  const openSteps = useOpenOnce(() => {
    router.push({
      pathname: "/kahve/[id]/adim",
      params: { id, yontem: methodId, ...(aromaId !== undefined ? { aroma: aromaId } : {}) },
    });
  });

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (!recipe) {
    return <NotFound testID="detay-bulunamadi" onBack={goBack} />;
  }

  // Seçili yöntem, seçili aromayla (malzeme, adımlar ve alışveriş listesi buna göre).
  const method = resolveMethod(recipe, methodId, aromaId) ?? recipe.methods[0];
  const { profile } = recipe;
  const makeableAromas = new Set((recipe.aromas ?? []).filter((a) => aromaMakeable(recipe, a.id, inventory)).map((a) => a.id));
  const missing = missingEntries(method, inventory);
  const listedIds = shoppingItems.map((i) => i.itemId);
  // Listedeki öğütülmüş kahve ihtiyacı karşılıyorsa ayrıca değirmen eklenmez.
  const toAdd = missing
    .filter((itemId) => listedFor(inventory, itemId, listedIds) === undefined)
    .map((itemId) => neededFor(inventory, itemId));
  const toggleListed = (itemId: string) =>
    listedIds.includes(itemId) ? removeFromList(itemId) : addMissing([itemId]);

  return (
    <ScrollView testID="detay-kaydirma" style={styles.screen} contentContainerStyle={styles.content}>
      {/* Fotoğraf durum çubuğunun altına uzanır; ikonlar yalnızca bu ekran odaktayken açık renk. */}
      {focused && <StatusBar style="light" />}
      <Image source={recipe.photo} style={styles.photo} contentFit="cover" cachePolicy="memory-disk" />
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t.detay.back}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [
          styles.fab,
          styles.backFab,
          { top: insets.top + spacing.sm },
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="arrow-back" size={24} color={c.text} />
      </Pressable>
      <Pressable
        onPress={() => toggleFavorite(recipe.id)}
        accessibilityRole="button"
        // Etiket yapılacak işi söyler; ayrıca "seçili" bildirilmez (TalkBack çelişkili okumasın).
        accessibilityLabel={favorite ? t.detay.favoriteRemove : t.detay.favoriteAdd}
        android_ripple={{ color: c.track }}
        style={({ pressed }) => [
          styles.fab,
          styles.favoriteFab,
          { top: insets.top + spacing.sm },
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name={favorite ? "heart" : "heart-outline"} size={24} color={favorite ? c.number : c.text} />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.intro}>
          <Text style={styles.name}>{loc(recipe.name)}</Text>
          <Text style={styles.description}>{loc(recipe.description)}</Text>
        </View>
        <View style={styles.stats}>
          {/* Ekran okuyucu sayıyı birimiyle tek öğe olarak okur. */}
          <View accessible accessibilityLabel={format(t.detay.servingA11y, { n: recipe.servingMl })}>
            <Text style={styles.number}>{recipe.servingMl}</Text>
            <Text style={styles.statLabel}>{t.detay.servingUnit}</Text>
          </View>
          <View
            accessible
            accessibilityLabel={format(
              method.steps.length === 1 ? t.detay.stepsA11y.one : t.detay.stepsA11y.other,
              { n: method.steps.length },
            )}
          >
            <Text style={styles.number}>{method.steps.length}</Text>
            <Text style={styles.statLabel}>{stepsUnit(t, method.steps.length)}</Text>
          </View>
        </View>
        <View style={styles.profile}>
          {/* Sertlik kahve sertliğidir: kahvesiz içecekte gösterilmez. */}
          {recipe.category === "kahve" && <ProfileMeter label={t.profile.strength} value={profile.strength} />}
          <ProfileMeter label={t.profile.sweetness} value={sweetnessOf(recipe, aromaId)} />
          <ProfileMeter label={t.profile.milkiness} value={profile.milkiness} />
        </View>
        <MethodSelector methods={recipe.methods} selectedId={method.id} onSelect={setMethodId} />
        {recipe.aromas && aromaId !== undefined && (
          <AromaSelector aromas={recipe.aromas} selectedId={aromaId} makeable={makeableAromas} onSelect={setAromaId} />
        )}
        <RequirementList
          method={method}
          inventory={inventory}
          listedIds={listedIds}
          onToggleListed={toggleListed}
        />
        {missing.length > 0 &&
          (toAdd.length === 0 ? (
            <Button
              label={t.detay.openList}
              variant="secondary"
              // Liste Detay'ın üstünde açılır; geri tuşu Detay'a döner (kullanıcı kararı, 2026-12-10).
              // Çift dokunma iki liste ekranı açmaz.
              onPress={openList}
              fullWidth
            />
          ) : (
            <Button
              label={t.detay.addMissing}
              variant="secondary"
              onPress={() => addMissing([...new Set(toAdd)])}
              fullWidth
            />
          ))}
        <Button
          label={t.detay.start}
          onPress={openSteps}
          minHeight={52}
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

// Fotoğraf kenardan kenara ve köşesiz; ekrandaki tek yükseltiler fotoğrafın üstündeki iki yuvarlak düğmede.
const useStyles = makeStyles(({ c, type }) => ({
  screen: { flex: 1, backgroundColor: c.bg },
  content: { paddingBottom: spacing.xl },
  photo: { width: "100%", height: 280, backgroundColor: c.track },
  fab: {
    position: "absolute",
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: c.surface,
    elevation: 2,
  },
  backFab: { left: spacing.md },
  favoriteFab: { right: spacing.md },
  pressed: { opacity: 0.85 },
  body: { gap: spacing.lg, paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  intro: { gap: spacing.sm },
  name: { ...type.hero, color: c.text },
  description: { ...type.body, color: c.textMuted },
  stats: { flexDirection: "row", gap: spacing.xl },
  number: { ...type.numberSmall, color: c.number },
  statLabel: { ...type.label, color: c.textMuted },
  profile: { gap: spacing.sm },
}));
