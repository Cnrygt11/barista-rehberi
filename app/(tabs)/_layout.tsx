import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { tr } from "@/strings/tr";
import { colors, mutedText } from "@/ui/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

// Aktif sekme dolu, pasif sekme çizgili ikonla ayırt edilir.
const screens: { name: string; title: string; icon: IconName; iconActive: IconName }[] = [
  { name: "index", title: tr.tabs.kesfet, icon: "cafe-outline", iconActive: "cafe" },
  { name: "yol", title: tr.tabs.yol, icon: "map-outline", iconActive: "map" },
  { name: "mutfagim", title: tr.tabs.mutfagim, icon: "basket-outline", iconActive: "basket" },
  { name: "profil", title: tr.tabs.profil, icon: "person-outline", iconActive: "person" },
];

export default function TabsLayout() {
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
            title,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons name={focused ? iconActive : icon} size={size} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
