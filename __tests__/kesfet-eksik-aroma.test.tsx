jest.unmock("@/content/recipes");
jest.unmock("@/content/path");

import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

test("Bir eksikle kartı doğru aromayı açar ve yalnızca önerilen malzemeyi listeler", async () => {
  setDeviceLanguage("tr");
  for (const id of ["blender", "yogurt", "meyve-suyu"]) useUserStore.getState().toggleInventory(id);
  await renderRouter("./app");
  await fireEvent.press(screen.getByRole("radio", { name: "Diğerleri" }));
  await fireEvent.press(screen.getByLabelText("Smoothie, Eksik: Mango"));
  await waitFor(() => expect(screen).toHavePathname("/kahve/smoothie"));
  expect(screen.getByRole("button", { name: "Mango, eksik malzeme var", selected: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
  expect(useUserStore.getState().shoppingList.items).toEqual([{ itemId: "mango", checked: false }]);
});
