import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { useLang } from "@/i18n/LanguageProvider";
import type { Strings } from "@/strings";
import { colors, mutedText } from "@/ui/theme";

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
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.espresso,
        tabBarInactiveTintColor: mutedText,
        tabBarStyle: { backgroundColor: colors.milk },
        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      {screens.map(({ name, title, icon, iconActive }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t.tabs[title],
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons name={focused ? iconActive : icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
