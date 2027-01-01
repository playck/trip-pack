import {
  Utensils,
  Coffee,
  ShoppingBag,
  Bus,
  Camera,
  BedDouble,
  Plane,
  Ticket,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

import type { CategoryArt } from "@/shared/components/CategoryThumb";

export type ExpenseCategoryId =
  | "food"
  | "cafe"
  | "shopping"
  | "transport"
  | "tour"
  | "lodging"
  | "flight"
  | "ticket"
  | "etc"
  | "legacy";

export interface ExpenseCategoryDef {
  id: ExpenseCategoryId;
  label: string;
  icon: LucideIcon;
  color: string;
  /** 그림 테마에서 아이콘 대신 쓸 그림 */
  art?: CategoryArt;
}

export const EXPENSE_CATEGORIES: ExpenseCategoryDef[] = [
  { id: "food", label: "식비", icon: Utensils, color: "orange", art: "food" },
  { id: "cafe", label: "카페", icon: Coffee, color: "yellow", art: "cafe" },
  { id: "shopping", label: "쇼핑", icon: ShoppingBag, color: "pink", art: "shop" },
  { id: "transport", label: "교통", icon: Bus, color: "blue" },
  { id: "tour", label: "관광", icon: Camera, color: "teal", art: "view" },
  { id: "lodging", label: "숙박", icon: BedDouble, color: "purple", art: "stay" },
  { id: "flight", label: "항공", icon: Plane, color: "cyan", art: "airport" },
  { id: "ticket", label: "티켓", icon: Ticket, color: "red", art: "museum" },
  { id: "etc", label: "기타", icon: MoreHorizontal, color: "gray" },
];

const labelMap = new Map(EXPENSE_CATEGORIES.map((c) => [c.label, c]));

export function findCategoryByLabel(
  label?: string | null,
): ExpenseCategoryDef | undefined {
  if (!label) return undefined;
  return labelMap.get(label);
}
