import { colors } from "../theme";

test("palet spec ile birebir aynı", () => {
  expect(colors).toEqual({
    cream: "#F5EBDD",
    caramel: "#C68B59",
    espresso: "#3B2418",
    milk: "#FFF8F0",
    accent: "#7FA67A",
  });
});
