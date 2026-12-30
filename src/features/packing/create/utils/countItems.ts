import type { GeneratedCheckList } from "./generateCheckList";

export const countItems = (list: GeneratedCheckList[] | undefined) =>
  (list ?? []).reduce((sum, category) => sum + category.items.length, 0);
