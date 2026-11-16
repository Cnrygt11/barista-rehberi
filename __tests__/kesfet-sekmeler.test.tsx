import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";

const COFFEES = ["Espresso", "Latte", "French Press"];
const stock = (...ids: string[]) => ids.forEach((id) => useUserStore.getState().toggleInventory(id));
const radio = (name: string) => screen.getByRole("radio", { name });
const cardNames = () =>
  screen
    .getAllByRole("button")
    .map((b) => String(b.props.accessibilityLabel ?? ""))
    .filter((label) => /steps?, \d+ ml/.test(label))
    .map((label) => label.split(",")[0]);

test("açılışta Coffees seçili, kartlar yalnızca kahveler", async () => {
  await renderRouter("./app");
  expect(radio("Coffees").props.accessibilityState).toMatchObject({ checked: true });
  expect(radio("Other drinks").props.accessibilityState).toMatchObject({ checked: false });
  expect(cardNames()).toEqual(COFFEES);
});

test("Other drinks: yalnızca diğer içecekler ve onlarda geçen etiketler", async () => {
  await renderRouter("./app");
  await fireEvent.press(radio("Other drinks"));
  expect(cardNames()).toEqual(["Hot Chocolate"]);
  expect(screen.getByText("Milky & Smooth")).toBeTruthy();
  expect(screen.getByText("Sweet")).toBeTruthy();
  for (const hidden of ["Strong & Bold", "Iced", "Brewed"]) expect(screen.queryByText(hidden)).toBeNull();
});

test("sekme değişince etiket seçimi temizlenir", async () => {
  await renderRouter("./app");
  await fireEvent.press(screen.getByText("Strong & Bold"));
  expect(cardNames()).toEqual(["Espresso"]);
  await fireEvent.press(radio("Other drinks"));
  expect(cardNames()).toEqual(["Hot Chocolate"]);
  await fireEvent.press(radio("Coffees"));
  expect(cardNames()).toEqual(COFFEES);
});

test("favoriler bütün içecekleri gösterir: diğer içecek Kahveler sekmesinde de şeritte", async () => {
  useUserStore.getState().toggleFavorite("sicak-cikolata");
  await renderRouter("./app");
  expect(screen.getByText("Your favorites")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Hot Chocolate" })).toBeTruthy();
});

test("yapabileceklerin şeridi seçili sekmeye uyar", async () => {
  stock("sut", "kakao");
  await renderRouter("./app");
  expect(screen.queryByText("You can make now")).toBeNull();
  await fireEvent.press(radio("Other drinks"));
  expect(screen.getByText("You can make now")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Hot Chocolate" })).toBeTruthy();
});
