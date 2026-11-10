import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Gerçek StatusBar ağaçta bir şey çizmez; stilini görebilmek için yerine işaretli bir View konur.
jest.mock("expo-status-bar", () => {
  const { View } = jest.requireActual("react-native");
  return {
    ...jest.requireActual("expo-status-bar"),
    StatusBar: ({ style }: { style?: string }) => <View testID={`status-bar-${style}`} />,
  };
});

beforeEach(() => setDeviceLanguage("tr"));

test("Detay odaktayken durum çubuğu ikonları açık renk, çıkınca kalkar", async () => {
  await renderRouter("./app");
  expect(screen.queryAllByTestId("status-bar-light")).toHaveLength(0);

  await fireEvent.press(screen.getByText("Latte"));
  expect(screen.getAllByTestId("status-bar-light").length).toBeGreaterThan(0);

  await fireEvent.press(screen.getByLabelText("Geri dön"));
  await waitFor(() => expect(screen).toHavePathname("/"));
  expect(screen.queryAllByTestId("status-bar-light")).toHaveLength(0);
});
