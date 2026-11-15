import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Text } from "react-native";

import { useLang } from "@/i18n/LanguageProvider";
import type { Strings } from "@/strings";
import { useTheme } from "@/theme/ThemeProvider";
import { FONTS } from "@/theme/typography";
import { FreezeWhenBlurred } from "@/ui/FreezeWhenBlurred";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

// Aktif sekme dolu, pasif sekme çizgili ikonla ayırt edilir.
const screens: {
  name: string;
  title: keyof Strings["tabs"];
  icon: IconName;
  iconActive: IconName;
}[] = [
  { name: "index", title: "kesfet", icon: "cafe-outline", iconActive: "cafe" },
  { name: "yol", title: "yol", icon: "map-outline", iconActive: "map" },
  { name: "mutfagim", title: "mutfagim", icon: "basket-outline", iconActive: "basket" },
  { name: "profil", title: "profil", icon: "person-outline", iconActive: "person" },
];

export default function TabsLayout() {
  const { t } = useLang();
  const { c, type } = useTheme();
  return (
    <Tabs
      // Dil ve tema değişince yalnızca görünen sekme çizilir; diğerleri açılınca güncellenir.
      screenLayout={({ children }) => <FreezeWhenBlurred>{children}</FreezeWhenBlurred>}
      screenOptions={{
        // Sekmeler açılışta oluşturulur: tembel sekme Detay kapanırken aynı anda oluşturulunca Android'de
        // görünür katmana bağlanmıyordu (boş ekran) ve her sekmenin ilk açılışı gecikiyordu.
        lazy: false,
        headerShown: false,
        tabBarActiveTintColor: c.text,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopWidth: 0, elevation: 0 },
        sceneStyle: { backgroundColor: c.bg },
      }}
    >
      {screens.map(({ name, title, icon, iconActive }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t.tabs[title],
            // Aktif etiket 600 ağırlık; pasif etiket caption'ın kendi ağırlığında.
            tabBarLabel: ({ focused, color, children }) => (
              <Text
                style={[
                  type.caption,
                  { color, textAlign: "center" },
                  focused && { fontFamily: FONTS.semibold },
                ]}
              >
                {children}
              </Text>
            ),
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons name={focused ? iconActive : icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
