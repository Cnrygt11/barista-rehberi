/** Kimlik kümesi ve son değişiklik anı: envanter ve favoriler (Aşama 5'te `updatedAt` büyük olan kazanır). */
export type IdSet = { ids: string[]; updatedAt: number };

/** Kümede yoksa sona ekler, varsa çıkarır. */
export function toggleId(set: IdSet, id: string, now: number): IdSet {
  const ids = set.ids.includes(id) ? set.ids.filter((x) => x !== id) : [...set.ids, id];
  return { ids, updatedAt: now };
}

/** Kayıttakiler kaybolmaz, yeniler sona eklenir; eklenecek yoksa kayıttaki küme aynen döner. */
export function unionIds(stored: IdSet, local: IdSet): IdSet {
  const added = local.ids.filter((id) => !stored.ids.includes(id));
  return added.length === 0 ? stored : { ids: [...stored.ids, ...added], updatedAt: local.updatedAt };
}
