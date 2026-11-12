import { fireEvent, render, screen } from "@testing-library/react-native";
import type * as React from "react";

import { ThemeProvider } from "@/theme/ThemeProvider";

import { Segmented } from "../Segmented";

const OPTIONS = [
  { value: "tr", text: "Türkçe" },
  { value: "en", text: "English" },
] as const;

const draw = (onChange: (v: "tr" | "en") => void) =>
  render(
    <ThemeProvider>
      <Segmented label="Dil" options={OPTIONS} value="tr" onChange={onChange} />
    </ThemeProvider>,
  );

// Dil ve tema geçişi bütün açık sekmeleri yeniden çizer: değişiklik transition içinde yapılır
// (ağır çizim arka planda, dilimlenerek); seçim iyimser olarak hemen görünür.
test("seçim değişikliği transition içinde bildirilir", async () => {
  // `import * as` Babel'de kopya nesne verir; casus bileşenin çağırdığı asıl modüle bağlanır.
  const transition = jest.spyOn(jest.requireActual<typeof React>("react"), "startTransition");
  const onChange = jest.fn();
  await draw(onChange);
  await fireEvent.press(screen.getByRole("radio", { name: "English" }));
  expect(transition).toHaveBeenCalledTimes(1);
  expect(onChange).toHaveBeenCalledWith("en");
  transition.mockRestore();
});

test("seçili olana basmak değişiklik bildirmez", async () => {
  const onChange = jest.fn();
  await draw(onChange);
  await fireEvent.press(screen.getByRole("radio", { name: "Türkçe" }));
  expect(onChange).not.toHaveBeenCalled();
});
