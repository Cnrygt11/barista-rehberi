import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { tr } from "@/strings/tr";
import { colors } from "@/ui/theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const screens: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: tr.tabs.kesfet, icon: "cafe-outline" },
  { name: "yol", title: tr.tabs.yol, icon: "map-outline" },
  { name: "mutfagim", title: tr.tabs.mutfagim, icon: "basket-outline" },
  { name: "profil", title: tr.tabs.profil, icon: "person-outline" },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.espresso,
        tabBarInactiveTintColor: colors.caramel,
        tabBarStyle: { backgroundColor: colors.milk },
        sceneStyle: { backgroundColor: colors.cream },
      }}
    >
      {screens.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons
                name={icon}
                size={size}
                color={focused ? colors.espresso : colors.caramel}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
