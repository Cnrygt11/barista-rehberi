import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

test.each([
  [
    "tr",
    ["Barista Yolu", "Barista Yolu yakında", "Kolaydan zora sıralı kahve rotası burada açılacak."],
    [
      "Mutfağım",
      "Mutfağım yakında",
      "Evindeki malzemeleri işaretleyip neler yapabileceğini burada göreceksin.",
    ],
  ],
  [
    "en",
    ["Barista Path", "Barista Path is coming soon", "A coffee route from easy to hard will open here."],
    [
      "My Kitchen",
      "My Kitchen is coming soon",
      "Mark what you have at home and see what you can make here.",
    ],
  ],
])("Yakında ekranları %s", async (lang, yol, mutfak) => {
  setDeviceLanguage(lang);
  await renderRouter("./app");
  for (const [tab, heading, body] of [yol, mutfak]) {
    await fireEvent.press(screen.getAllByText(tab)[0]);
    expect(screen.getByRole("header", { name: heading })).toBeTruthy();
    expect(screen.getByText(body)).toBeTruthy();
  }
});
