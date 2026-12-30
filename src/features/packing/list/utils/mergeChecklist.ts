interface Named {
  name: string;
}

// DB 유니크 인덱스(lower(btrim(name)))와 같은 기준
const nameKey = (name: string) => name.trim().toLowerCase();

export const isSameName = (a: string, b: string) => nameKey(a) === nameKey(b);

/** 이미 있는 것과 앞에서 나온 것을 빼고 새 아이템만 남긴다. */
export function pickNewItems<T extends Named>(
  items: T[],
  existing: Named[] = [],
): T[] {
  const seen = new Set(existing.map((item) => nameKey(item.name)));
  return items.filter((item) => {
    const key = nameKey(item.name);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 이름이 같은 카테고리를 하나로 합치고 겹치는 아이템을 뺀다. */
export function mergeSameNameCategories<
  I extends Named,
  C extends Named & { items: I[] },
>(categories: C[]): C[] {
  const byName = new Map<string, C>();
  for (const category of categories) {
    const key = nameKey(category.name);
    const items = [...(byName.get(key)?.items ?? []), ...category.items];
    byName.set(key, {
      ...(byName.get(key) ?? category),
      items: pickNewItems(items),
    });
  }
  return [...byName.values()];
}
