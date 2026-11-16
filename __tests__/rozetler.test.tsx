import { router } from "expo-router";
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import type { Completion } from "@/domain/userState";
import { useUserStore } from "@/store/userStore";
import { played } from "@/test-utils/played";

const c = (recipeId: string, methodId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId, at });
const open = () => renderRouter("./app", { initialUrl: "/rozetler" });

test("başlık, sayı ve dolu gruplar; boş grup gösterilmez", async () => {
  await open();
  expect(screen.getByRole("header", { name: "Badges" })).toBeTruthy();
  expect(screen.getByText("0 / 15")).toBeTruthy();
  expect(screen.getByRole("header", { name: "Coffee" })).toBeTruthy();
  expect(screen.getByRole("header", { name: "Coffee Path" })).toBeTruthy();
  // Gerçek rozetlerde henüz diğer içecek ya da Tezgâh Yolu rozeti yok.
  expect(screen.queryByRole("header", { name: "Other drinks" })).toBeNull();
  expect(screen.queryByRole("header", { name: "Counter Path" })).toBeNull();
});

test("kazanılan ve kazanılmayan rozetler okunur", async () => {
  useUserStore.setState({ completions: played([c("french-press", "press", 1)]) });
  await open();
  expect(screen.getByLabelText("First Cup, earned")).toBeTruthy();
  expect(screen.getByLabelText(/^Globetrotter, not earned/)).toBeTruthy();
});

test("geri düğmesi Profil'e döner", async () => {
  await renderRouter("./app", { initialUrl: "/profil" });
  await fireEvent.press(screen.getByRole("button", { name: "Badges 0 / 15" }));
  expect(screen).toHavePathname("/rozetler");
  await fireEvent.press(screen.getByRole("button", { name: "Back to profile" }));
  expect(screen).toHavePathname("/profil");
});

test("derin linkle açılınca geri Profil'i açar", async () => {
  await open();
  expect(router.canGoBack()).toBe(false);
  await fireEvent.press(screen.getByRole("button", { name: "Back to profile" }));
  expect(screen).toHavePathname("/profil");
});
