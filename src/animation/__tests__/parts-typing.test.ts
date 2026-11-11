import type { AnimationSpec } from "../types";
import { PARTS } from "../timelines";
import type { Part } from "../timelines";

type PourSpec = Extract<AnimationSpec, { type: "pour" }>;

describe("parça eşlemesi tipleri", () => {
  test("her parça kendi spec tipine bağlıdır", () => {
    const pour: Part<PourSpec> = PARTS.pour;
    // @ts-expect-error extract parçası pour spec'i kabul edemez
    const wrong: Part<PourSpec> = PARTS.extract;
    expect(pour).toBe(PARTS.pour);
    expect(wrong).toBe(PARTS.extract);
  });
});
