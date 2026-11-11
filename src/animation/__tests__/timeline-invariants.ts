import type { SceneState } from "../types";

const EPS = 1e-9;

/** Her zaman çizelgesi çıktısının uyması gereken sahne değişmezleri. */
export function expectValidScene(s: SceneState): void {
  let prevTo = 0;
  for (const layer of s.layers) {
    expect(layer.from).toBeGreaterThanOrEqual(0);
    expect(layer.to).toBeLessThanOrEqual(1 + EPS);
    expect(layer.from).toBeLessThan(layer.to);
    // sıralı ve çakışmasız: her katman öncekinin bittiği yerden ya da üstünden başlar
    expect(layer.from).toBeGreaterThanOrEqual(prevTo - EPS);
    prevTo = layer.to;
  }
}
