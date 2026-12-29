import {
  ESSENTIAL_ITEMS,
  DOMESTIC_ESSENTIAL_ITEMS,
  ELECTRONICS_ITEMS,
  CLOTHING_ITEMS,
  TOILETRIES_ITEMS,
  COSMETICS_ITEMS,
  EMERGENCY_MED_ITEMS,
  MISC_OPTIONAL_ITEMS,
  BABY_ITEMS,
  CHILD_ITEMS,
  PET_TRAVEL_ITEMS,
  SUMMER_ITEMS,
  WINTER_ITEMS,
  RAINY_ITEMS,
} from "@/shared/data/checkList";
import { isIncludedInStyle } from "@/shared/data/checkList";
import type { PackItem, PackingStyle } from "@/shared/data/checkList";
import { COUNTRY_ENTRY_HIGHLIGHTS } from "@/shared/data/entryInfo";
import { getEntryDeclaration } from "@/shared/data/entryDeclarations";
import { getTravelAuthorization } from "@/shared/data/travelAuthorizations";
import { ESSENTIAL_CATEGORY_NAME } from "@/shared/data/essentialItemGuides";
import { toIsoCountryCode } from "@/shared/data/regions";
import { getPlugNote } from "@/shared/data/plugStandards";

import type { PackingCreateState } from "../store/packingCreateAtom";
import { getVisaNote, getVisaRule } from "./visaRules";
import { getSeason, isRainySeason, getTripDays } from "./climateRules";
import { TRIP_TYPE_CATEGORY_MAP } from "./tripTypeMap";

/** 미국 코드(US)를 쓰지만 괌 규정이 따로 정리된 지역 */
const GUAM_REGION_IDS: ReadonlySet<string> = new Set(["us-guam"]);

export interface GeneratedCheckList {
  categoryName: string;
  items: PackItem[];
}

export function generateCheckList(
  state: PackingCreateState,
  packingStyle: PackingStyle = "full",
): GeneratedCheckList[] {
  const result: GeneratedCheckList[] = [];
  const countryCode = state.region?.countryCode ?? "KR";
  const isOverseasTrip = countryCode !== "KR";
  const visaRule = getVisaRule(countryCode, state.region?.id);

  // ── 1. 필수 준비물 ──
  if (isOverseasTrip) {
    const essentialItems = [...ESSENTIAL_ITEMS];
    const passportIndex = essentialItems.findIndex(
      (item) => item.name === "여권",
    );
    const insertAt = passportIndex >= 0 ? passportIndex + 1 : 0;
    essentialItems.splice(insertAt, 0, {
      name: visaRule.required ? "비자" : "비자 정보 확인",
      required: visaRule.required,
      notes: getVisaNote(visaRule),
    });

    // 전자 입국신고·입국카드가 있는 국가면 비자 아이템 바로 뒤에 삽입
    const declaration = getEntryDeclaration(countryCode);
    if (declaration) {
      essentialItems.splice(insertAt + 1, 0, {
        name: declaration.name,
        required: declaration.required,
        notes: [declaration.deadline, declaration.note]
          .filter(Boolean)
          .join(", "),
      });
    }

    // 무비자여도 출발 전 받아야 하는 전자여행허가(ESTA 등) — 비자 아이템 바로 뒤
    const authorization = getTravelAuthorization(countryCode, state.region?.id);
    if (authorization) {
      essentialItems.splice(insertAt + 1, 0, {
        name: authorization.name,
        required: true,
        notes: authorization.note,
      });
    }

    // 아이와 함께면 미성년자 입국 서류 — 규정이 있는 나라만, 여권 바로 뒤
    const hasChild =
      state.companionTypes.includes("아이") ||
      state.companionTypes.includes("아기");
    const highlightCode = GUAM_REGION_IDS.has(state.region?.id ?? "")
      ? "GU"
      : toIsoCountryCode(countryCode);
    const minorDocument =
      COUNTRY_ENTRY_HIGHLIGHTS[highlightCode]?.minorDocument;
    if (hasChild && minorDocument) {
      essentialItems.splice(insertAt, 0, {
        name: "아이 동반 입국 서류",
        required: minorDocument.required,
        notes: minorDocument.note,
      });
    }

    result.push({
      categoryName: ESSENTIAL_CATEGORY_NAME,
      items: essentialItems,
    });
  } else {
    result.push({
      categoryName: ESSENTIAL_CATEGORY_NAME,
      items: DOMESTIC_ESSENTIAL_ITEMS,
    });
  }

  // ── 2. 기본 카테고리 ──
  const electronicsItems = isOverseasTrip
    ? ELECTRONICS_ITEMS.map((item) => {
        if (item.name === "멀티 플러그(국가별 어댑터)") {
          const plugNote = getPlugNote(countryCode);
          return plugNote ? { ...item, notes: plugNote } : item;
        }
        return item;
      })
    : ELECTRONICS_ITEMS;

  // 고정 블록은 사용자가 고른 조건이 아니라 항상 들어가는 구간이라 `tier` 만 본다
  const filterByPackingStyle = (items: PackItem[]) =>
    items.filter((item) => isIncludedInStyle(item.tier, packingStyle));

  result.push(
    { categoryName: "전자제품", items: filterByPackingStyle(electronicsItems) },
    { categoryName: "의류", items: filterByPackingStyle(CLOTHING_ITEMS) },
    { categoryName: "세면용품", items: filterByPackingStyle(TOILETRIES_ITEMS) },
    { categoryName: "화장품", items: filterByPackingStyle(COSMETICS_ITEMS) },
    {
      categoryName: "상비약",
      items: filterByPackingStyle(EMERGENCY_MED_ITEMS),
    },
    {
      categoryName: "기타용품",
      items: filterByPackingStyle(MISC_OPTIONAL_ITEMS),
    },
  );

  // ── 3. 계절별 아이템 ──
  if (state.dates.startDate) {
    const month = state.dates.startDate.getMonth();
    const season = getSeason(month, countryCode);
    const tripDays = state.dates.endDate
      ? getTripDays(state.dates.startDate, state.dates.endDate)
      : 1;

    if (season === "summer") {
      result.push({ categoryName: "여름 준비물", items: SUMMER_ITEMS });
    }

    if (season === "winter") {
      result.push({ categoryName: "겨울 준비물", items: WINTER_ITEMS });
    }

    if (isRainySeason(month, countryCode)) {
      result.push({ categoryName: "우기/장마 대비", items: RAINY_ITEMS });
    }

    if (tripDays > 1) {
      const clothingCategory = result.find((c) => c.categoryName === "의류");
      if (clothingCategory) {
        clothingCategory.items = clothingCategory.items.map((item) => {
          if (["속옷", "양말"].includes(item.name)) {
            return {
              ...item,
              notes: `${tripDays - 1}박이면 ${tripDays}벌 이상 권장`,
            };
          }
          return item;
        });
      }
    }
  }

  // ── 4. 동행자 유형별 카테고리 ──
  if (state.companionTypes.includes("아기")) {
    result.push({ categoryName: "유아용품", items: BABY_ITEMS });
  }

  if (state.companionTypes.includes("아이")) {
    result.push({ categoryName: "어린이용품", items: CHILD_ITEMS });
  }

  if (state.companionTypes.includes("반려동물")) {
    result.push({ categoryName: "반려동물용품", items: PET_TRAVEL_ITEMS });
  }

  // ── 5. 여행 유형별 카테고리 (미식은 해외일 때만) ──
  for (const tripType of state.tripTypes) {
    if (tripType === "미식" && !isOverseasTrip) continue;

    const mapping = TRIP_TYPE_CATEGORY_MAP[tripType];
    if (mapping) {
      result.push({
        categoryName: mapping.categoryName,
        items: mapping.items,
      });
    }
  }

  // 카테고리 간 중복 아이템 제거 (먼저 등장한 카테고리 우선)
  const usedItemNames = new Set<string>();
  for (const category of result) {
    category.items = category.items.filter((item) => {
      if (usedItemNames.has(item.name)) return false;
      usedItemNames.add(item.name);
      return true;
    });
  }

  return result;
}
