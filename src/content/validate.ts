import { ANIMATION_TYPES, LIQUID_IDS, VESSEL_IDS } from "../animation/types";
import type { LocalizedText } from "../i18n/lang";
import type { Badge } from "./badges";
import type { PathChapter } from "./path";
import { CATEGORIES, TAG_IDS, type Item, type Method, type Recipe, type Step } from "./types";

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const LANGS = ["tr", "en"] as const;

function checkText(errors: string[], context: string, field: string, text: LocalizedText): void {
  for (const lang of LANGS) {
    if (typeof text?.[lang] !== "string" || text[lang].trim() === "") {
      errors.push(`${context}: missing ${lang} text at ${field}`);
    }
  }
}

function checkLiquid(errors: string[], context: string, liquid: unknown): void {
  if (!(LIQUID_IDS as readonly unknown[]).includes(liquid)) {
    errors.push(`${context}: unknown liquid "${String(liquid)}"`);
  }
}

const MAX_BASE = 4;

function checkStep(errors: string[], context: string, step: Step): void {
  const { type } = step.animation;
  const params = (step.animation as { params?: Record<string, unknown> }).params;

  if (type === "pour" || type === "drizzle") {
    if (params === undefined || params.liquid === undefined) {
      errors.push(`${context}: ${type} needs params.liquid`);
    } else if (type === "drizzle" && params.liquid !== "syrup" && params.liquid !== "chocolate") {
      errors.push(`${context}: drizzle liquid must be syrup or chocolate`);
    } else {
      checkLiquid(errors, context, params.liquid);
    }
  }
  if (params?.amount !== undefined && !(typeof params.amount === "number" && params.amount > 0)) {
    errors.push(`${context}: amount must be > 0`);
  }
  if (params?.base !== undefined) {
    if (Array.isArray(params.base)) {
      for (const liquid of params.base) checkLiquid(errors, context, liquid);
      // çizici en fazla 5 katman çizer: 4 base + adımın kendi katmanı
      if (params.base.length > MAX_BASE) errors.push(`${context}: base too long (max ${MAX_BASE})`);
    } else errors.push(`${context}: base must be an array`);
  }

  // Sayaçlı adımda timerSec unutulmasın; sayaçsız durağan sahne açıkça `still` ile işaretlenir.
  if (type === "timer") {
    const still = params?.still === true;
    if (!still && step.timerSec === undefined) errors.push(`${context}: timer step needs timerSec or params.still`);
    if (still && step.timerSec !== undefined) errors.push(`${context}: still timer has no timerSec`);
  }
  if (step.timerSec !== undefined && !(typeof step.timerSec === "number" && step.timerSec > 0)) {
    errors.push(`${context}: timerSec must be > 0`);
  }
}

/** Yöntemin (ya da aromalı yöntemin) öğeleri ve adımları. */
function checkMethodBody(
  errors: string[],
  m: string,
  itemsById: ReadonlyMap<string, Item>,
  method: Pick<Method, "equipment" | "ingredients" | "steps">,
): void {
  for (const { itemId, amount } of method.ingredients) {
    checkText(errors, m, `ingredients[${itemId}].amount`, amount);
  }
  const usedItems = new Set<string>();
  for (const { itemId } of [...method.equipment, ...method.ingredients]) {
    if (usedItems.has(itemId)) errors.push(`${m}: duplicate item "${itemId}"`);
    usedItems.add(itemId);
  }
  for (const { itemId: id } of method.equipment) {
    const item = itemsById.get(id);
    if (!item) errors.push(`${m}: unknown item "${id}"`);
    else if (item.kind !== "equipment") errors.push(`${m}: "${id}" is not equipment`);
  }
  for (const { itemId } of method.ingredients) {
    const item = itemsById.get(itemId);
    if (!item) errors.push(`${m}: unknown item "${itemId}"`);
    else if (item.kind !== "ingredient") errors.push(`${m}: "${itemId}" is not an ingredient`);
  }
  if (method.steps.length === 0) errors.push(`${m}: no steps`);
  method.steps.forEach((step, i) => {
    const s = `${m} step ${i + 1}`;
    checkText(errors, s, "text", step.text);
    if (step.tip !== undefined) checkText(errors, s, "tip", step.tip);
    if (!(ANIMATION_TYPES as readonly string[]).includes(step.animation.type)) {
      errors.push(`${s}: unknown animation "${step.animation.type}"`);
    }
    if (!(VESSEL_IDS as readonly string[]).includes(step.animation.vessel)) {
      errors.push(`${s}: unknown vessel "${step.animation.vessel}"`);
    }
    checkStep(errors, s, step);
  });
}

export function validateCatalog(input: {
  recipes: readonly Recipe[];
  items: readonly Item[];
  chapters: readonly PathChapter[];
}): string[] {
  const { recipes, items, chapters } = input;
  const errors: string[] = [];

  const itemsById = new Map<string, Item>();
  for (const item of items) {
    if (!ID_PATTERN.test(item.id)) errors.push(`invalid id "${item.id}"`);
    if (itemsById.has(item.id)) errors.push(`duplicate item id "${item.id}"`);
    else itemsById.set(item.id, item);
    checkText(errors, `item ${item.id}`, "name", item.name);
    checkText(errors, `item ${item.id}`, "category", item.category);
  }

  const recipeIds = new Set<string>();
  for (const recipe of recipes) {
    if (!ID_PATTERN.test(recipe.id)) errors.push(`invalid id "${recipe.id}"`);
    if (recipeIds.has(recipe.id)) errors.push(`duplicate recipe id "${recipe.id}"`);
    recipeIds.add(recipe.id);

    const r = `recipe ${recipe.id}`;
    checkText(errors, r, "name", recipe.name);
    checkText(errors, r, "description", recipe.description);
    if (typeof recipe.photo !== "number") errors.push(`${r}: missing photo`);
    if (!(CATEGORIES as readonly unknown[]).includes(recipe.category)) {
      errors.push(`${r}: unknown category "${String(recipe.category)}"`);
    }
    if (recipe.tags.length === 0) errors.push(`${r}: no tags`);
    if (recipe.methods.length === 0) errors.push(`${r}: no methods`);
    for (const key of ["strength", "sweetness", "milkiness"] as const) {
      if (![0, 1, 2, 3].includes(recipe.profile[key])) errors.push(`${r}: ${key} out of range`);
    }

    const methodIds = new Set<string>();
    for (const method of recipe.methods) {
      const m = `${r}/${method.id}`;
      if (methodIds.has(method.id)) errors.push(`${r}: duplicate method id "${method.id}"`);
      methodIds.add(method.id);
      checkText(errors, m, "label", method.label);
      checkMethodBody(errors, m, itemsById, method);
    }

    if (recipe.aromas !== undefined) {
      if (recipe.aromas.length === 0) errors.push(`${r}: empty aromas`);
      const aromaIds = new Set<string>();
      for (const aroma of recipe.aromas) {
        const a = `${r}/aroma ${aroma.id}`;
        if (aromaIds.has(aroma.id)) errors.push(`${r}: duplicate aroma id "${aroma.id}"`);
        aromaIds.add(aroma.id);
        checkText(errors, a, "label", aroma.label);
        if (aroma.sweetness !== undefined && ![0, 1, 2, 3].includes(aroma.sweetness)) errors.push(`${a}: sweetness out of range`);
        for (const [methodId, override] of Object.entries(aroma.methods ?? {})) {
          const base = recipe.methods.find((m) => m.id === methodId);
          if (!base) {
            errors.push(`${a}: unknown method "${methodId}"`);
            continue;
          }
          // Aromalı yöntem de bir yöntem gibi denetlenir: tabanın ekipmanı, aromanın listeleri.
          checkMethodBody(errors, `${r}/${methodId}/aroma ${aroma.id}`, itemsById, {
            equipment: base.equipment,
            ingredients: override.ingredients ?? base.ingredients,
            steps: override.steps ?? base.steps,
          });
        }
      }
    }
  }

  for (const tag of TAG_IDS) {
    if (!recipes.some((recipe) => recipe.tags.includes(tag))) errors.push(`tag ${tag}: no recipe`);
  }

  // Barista Yolu: her durağın tarifi var, durak Yol'da bir kez, ders metinleri iki dilde dolu.
  const chapterIds = new Set<string>();
  const seen = new Set<string>();
  for (const chapter of chapters) {
    const ch = `chapter ${chapter.id}`;
    if (chapterIds.has(chapter.id)) errors.push(`duplicate chapter id "${chapter.id}"`);
    chapterIds.add(chapter.id);
    checkText(errors, ch, "title", chapter.title);
    for (const stop of chapter.stops) {
      const st = `${ch}/${stop.recipeId}`;
      if (!recipeIds.has(stop.recipeId)) errors.push(`${ch}: unknown recipe "${stop.recipeId}"`);
      if (seen.has(stop.recipeId)) errors.push(`${ch}: duplicate stop "${stop.recipeId}"`);
      seen.add(stop.recipeId);
      checkText(errors, st, "skill", stop.lesson.skill);
      checkText(errors, st, "why", stop.lesson.why);
      checkText(errors, st, "avoid", stop.lesson.avoid);
      if (stop.lesson.how.length === 0) errors.push(`${st}: no how`);
      stop.lesson.how.forEach((how, i) => checkText(errors, st, `how ${i}`, how));
    }
  }

  return errors;
}

/** Rozet ve unvan metinleri iki dilde dolu, rozet id'leri benzersiz, etiketler tanımlı. */
export function validateBadges(
  badges: readonly Badge[],
  titles: readonly { name: LocalizedText }[],
  chapterIds: readonly string[],
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const badge of badges) {
    if (ids.has(badge.id)) errors.push(`duplicate badge id "${badge.id}"`);
    ids.add(badge.id);
    checkText(errors, `badge ${badge.id}`, "name", badge.name);
    checkText(errors, `badge ${badge.id}`, "description", badge.description);
    if ("category" in badge.rule && !(CATEGORIES as readonly string[]).includes(badge.rule.category)) {
      errors.push(`badge ${badge.id}: unknown category "${String(badge.rule.category)}"`);
    }
    if (badge.rule.kind === "tag" && !(TAG_IDS as readonly string[]).includes(badge.rule.tag)) {
      errors.push(`badge ${badge.id}: unknown tag "${badge.rule.tag}"`);
    }
    if (badge.rule.kind === "chapter" && !chapterIds.includes(badge.rule.chapterId)) {
      errors.push(`badge ${badge.id}: unknown chapter "${badge.rule.chapterId}"`);
    }
  }
  titles.forEach((title, i) => checkText(errors, `title ${i}`, "name", title.name));
  return errors;
}
