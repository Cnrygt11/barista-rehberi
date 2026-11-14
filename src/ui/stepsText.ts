import type { Strings } from "@/strings";
import { format } from "@/strings/format";

/** "5 adımlı" / "5 steps": Adım Modu'nda "Yaptım!"a kadar kaydırılan sayfa sayısı. */
export const stepsText = (t: Strings, n: number) => format(n === 1 ? t.steps.one : t.steps.other, { n });

/** Detay'daki iri rakamın altındaki birim: "adım" / "step" / "steps". */
export const stepsUnit = (t: Strings, n: number) => (n === 1 ? t.detay.steps.one : t.detay.steps.other);
