import { getRecipe } from "../../content/recipes";
import { methodSteps } from "../steps";

test("methodSteps: yöntemin adım sayısı", () => expect(methodSteps(getRecipe("latte")!, "moka")).toBe(5));

test("methodSteps: bilinmeyen yöntem → ilk yöntem", () => expect(methodSteps(getRecipe("latte")!, "x")).toBe(3));
