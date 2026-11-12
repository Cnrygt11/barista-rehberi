import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { setDeviceLanguage } from "@/test-utils/i18nMocks";

test.each([
  [
    "tr",
    ["Barista Yolu", "Barista Yolu yakında", "Kolaydan zora sıralı kahve rotası burada açılacak."],
  ],
  [
    "en",
    ["Barista Path", "Barista Path is coming soon", "A coffee route from easy to hard will open here."],
  ],
])("Yakında ekranı %s", async (lang, [tab, heading, body]) => {
  setDeviceLanguage(lang);
  await renderRouter("./app");
  await fireEvent.press(screen.getAllByText(tab)[0]);
  expect(screen.getByRole("header", { name: heading })).toBeTruthy();
  expect(screen.getByText(body)).toBeTruthy();
});
