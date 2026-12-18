import { fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { StyleSheet } from "react-native";

import { useUserStore } from "@/store/userStore";

// Test kataloğu: Kahve Yolu [french-press | espresso, latte], Tezgâh Yolu [sicak-cikolata].
const open = () => renderRouter("./app", { initialUrl: "/yol" });
const stops = () => screen.getAllByTestId(/^yol-durak-/).map((el) => el.props.testID);
const radio = (name: string) => screen.getByRole("radio", { name });

test("açılışta Coffee Path seçili ve onun durakları", async () => {
  await open();
  expect(radio("Coffee Path").props.accessibilityState).toMatchObject({ checked: true });
  expect(stops()).toEqual(["yol-durak-french-press", "yol-durak-espresso", "yol-durak-latte"]);
});

test("Counter Path: kendi durakları, numaraları ve bölümü", async () => {
  await open();
  await fireEvent.press(radio("Counter Path"));
  expect(stops()).toEqual(["yol-durak-sicak-cikolata"]);
  expect(screen.getByRole("button", { name: /^1\. Hot Chocolate, Melting chocolate, up next/ })).toBeTruthy();
  expect(screen.getByRole("header", { name: "Chapter 1, Warm & milky, 0 of 1" })).toBeTruthy();
  expect(screen.getByRole("progressbar", { name: "0 of 1 stops passed" })).toBeTruthy();
});

// Telefonda (2026-12-18): yol değişince ekran bir an bozulup düzeliyordu. Gövde yeniden kurulunca kaydırma
// alanı, çizgi ve ölçülen genişlik sıfırlanıyordu. Yol değişince aynı ekran kalır, yalnızca içerik değişir.
test("yol değişince kaydırma alanı yeniden kurulmaz, ölçülen genişlik korunur", async () => {
  await open();
  const scrollView = screen.getByTestId("yol-kaydirma");
  const area = screen.getByTestId("yol-alani");
  await fireEvent(area, "layout", { nativeEvent: { layout: { x: 0, y: 200, width: 360, height: 1000 } } });
  await fireEvent.press(radio("Counter Path"));
  expect(screen.getByTestId("yol-kaydirma")).toBe(scrollView);
  // Yeni yolun durağı ölçüm beklemeden ekrana yerleşir (genişlik 0'a dönseydi solda, ekran dışında kalırdı).
  const left = StyleSheet.flatten(screen.getByTestId("yol-durak-sicak-cikolata").props.style).left as number;
  expect(left).toBeGreaterThan(0);
  expect(stops()).toEqual(["yol-durak-sicak-cikolata"]);
});

test("Tezgâh Yolu bitince kendi adıyla tamam", async () => {
  useUserStore.setState({
    completions: [{ id: "a", recipeId: "sicak-cikolata", methodId: "tencere", at: 1, stop: true }],
  });
  await open();
  expect(screen.queryByText("Counter Path complete")).toBeNull();
  await fireEvent.press(radio("Counter Path"));
  expect(screen.getByText("Counter Path complete")).toBeTruthy();
});

test("Kahve Yolu bitince Coffee Path complete", async () => {
  useUserStore.setState({ skipped: { ids: ["french-press", "espresso", "latte"], updatedAt: 1 } });
  await open();
  expect(screen.getByText("Coffee Path complete")).toBeTruthy();
});

test("Tezgâh durağının ders kartı kendi yolundan: Kahve Yolu bitmemişken kilitli değil", async () => {
  await renderRouter("./app", { initialUrl: "/yol/sicak-cikolata" });
  expect(screen.getByText("Chapter 1 · Warm & milky")).toBeTruthy();
  expect(screen.getByText("Stop 1")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Practise by making Hot Chocolate" })).toBeTruthy();
  expect(screen.queryByText("Complete the previous stop")).toBeNull();
});
