import { renderHook } from "@testing-library/react-native";

import type { Completion } from "@/domain/userState";
import { played } from "@/test-utils/played";

import { usePath, useProgress } from "../useProgress";
import { useUserStore } from "../userStore";

const c = (recipeId: string, at: number): Completion => ({ id: `${recipeId}-${at}`, recipeId, methodId: "x", at });

test("kayıtlardan ilerleme hesaplanır", async () => {
  useUserStore.setState({ completions: played([c("french-press", 1), c("latte", 2)]) });
  const { result } = await renderHook(() => useProgress());
  const p = result.current;
  expect(p.totalXp).toBe(105);
  expect(p.level.level).toBe(2);
  expect(p.count).toBe(2);
  expect(p.doneIds.has("latte")).toBe(true);
  expect(p.badges.filter((s) => s.earnedAt !== null).map((s) => s.badge.id)).toEqual([
    "ilk-fincan",
    "demleme-kasifi",
    "sutlu-severler",
    "bolum-demleme",
    "yolun-yarisi",
  ]);
});

test("katalogda olmayan kayıt toplam kahve sayısına girmez", async () => {
  useUserStore.setState({ completions: [c("yok", 1)] });
  const { result } = await renderHook(() => useProgress());
  expect(result.current.count).toBe(0);
  expect(result.current.totalXp).toBe(0);
});

test("kayıtlar değişmedikçe aynı nesne", async () => {
  useUserStore.setState({ completions: [c("latte", 1)] });
  const { result, rerender } = await renderHook(() => useProgress());
  const first = result.current;
  await rerender({});
  expect(result.current).toBe(first);
});

test("usePath kayıtları ve atlamaları birlikte okur", async () => {
  useUserStore.setState({
    completions: [{ id: "a", recipeId: "french-press", methodId: "press", at: 1 }],
    skipped: { ids: ["espresso"], updatedAt: 1 },
  });
  const { result } = await renderHook(() => usePath());
  expect(result.current).toMatchObject({ passed: 2, total: 3, next: "latte" });
});
