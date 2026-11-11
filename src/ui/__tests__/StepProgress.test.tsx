import { render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";

import { ThemeProvider } from "@/theme/ThemeProvider";
import { PALETTES } from "@/theme/palette";
import { StepProgress } from "../StepProgress";

const bgOf = (i: number) =>
  StyleSheet.flatten(screen.getAllByTestId("step-segment", { includeHiddenElements: true })[i].props.style);

test("geçilen meterFill, şimdiki uzun hap, kalanlar track", async () => {
  await render(
    <ThemeProvider>
      <StepProgress count={4} index={1} />
    </ThemeProvider>,
  );
  const p = PALETTES.light;
  expect(screen.getAllByTestId("step-segment", { includeHiddenElements: true })).toHaveLength(4);
  expect(bgOf(0).backgroundColor).toBe(p.meterFill);
  expect(bgOf(1).backgroundColor).toBe(p.meterFill);
  expect(bgOf(1).width).toBeGreaterThan(bgOf(0).width);
  expect(bgOf(2).backgroundColor).toBe(p.track);
  expect(bgOf(3).backgroundColor).toBe(p.track);
});

test("ekran okuyucudan gizli", async () => {
  await render(
    <ThemeProvider>
      <StepProgress count={3} index={0} />
    </ThemeProvider>,
  );
  expect(screen.queryAllByTestId("step-segment")).toHaveLength(0);
});
