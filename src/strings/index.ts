import type { Lang } from "@/i18n/lang";
import { en } from "./en";
import { tr } from "./tr";

type DeepWiden<T> = T extends string
  ? string
  : { -readonly [K in keyof T]: DeepWiden<T[K]> };

export type Strings = DeepWiden<typeof tr>;

export const STRINGS: Record<Lang, Strings> = { tr, en };
