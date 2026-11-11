import {
  BigShouldersDisplay_700Bold,
  BigShouldersDisplay_900Black,
} from "@expo-google-fonts/big-shoulders-display";
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
} from "@expo-google-fonts/instrument-sans";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { I18nManager } from "react-native";

import { LanguageProvider } from "@/i18n/LanguageProvider";
import { FONTS } from "@/theme/typography";
import { ThemeProvider, useTheme } from "@/theme/ThemeProvider";

// Yazı tipleri yüklenene kadar açılış ekranı kalır.
SplashScreen.preventAutoHideAsync().catch(() => {});
// Sağdan sola yazılan dillerdeki telefonlarda arayüz aynalanmaz.
I18nManager.allowRTL(false);
I18nManager.forceRTL(false);

function ThemedStack() {
  const { c, scheme } = useTheme();
  // Ekran geçişlerinde yığının arkasındaki kök görünüm açığa çıkar; zemini temayla
  // eşleşmezse (Expo Go'da beyaz) geçişte beyaz parlama olur.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(c.bg).catch(() => {});
  }, [c.bg]);
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.bg },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [FONTS.display]: BigShouldersDisplay_900Black,
    [FONTS.unit]: BigShouldersDisplay_700Bold,
    [FONTS.regular]: InstrumentSans_400Regular,
    [FONTS.medium]: InstrumentSans_500Medium,
    [FONTS.semibold]: InstrumentSans_600SemiBold,
  });

  const ready = loaded || error != null;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Yükleme hata verirse sistem yazı tipiyle açılır.
  if (!ready) return null;

  return (
    <LanguageProvider>
      <ThemeProvider>
        <ThemedStack />
      </ThemeProvider>
    </LanguageProvider>
  );
}
