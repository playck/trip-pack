import { regionsList } from "@/shared/data/regions";

/** 그림이 있는 여행지. 파일은 `public/trip-art/{이름}.svg`. */
const REGION_ART = new Set(["jp-osaka", "vn-danang", "kr-jeju", "th-bangkok"]);
/** 도시 그림이 없을 때 쓰는 나라 그림 */
const COUNTRY_ART: Record<string, string> = { FR: "fr", VN: "vn" };

/** `card` = 가로로 긴 카드용, `hero` = 홈 맨 위의 세로로 긴 그림 */
export type TripArtShape = "card" | "hero";

/** 어느 여행지에나 어울리는 홈 그림 */
export const DEFAULT_HERO_ART = "/trip-art/hero/sky.svg";

/** 여행지 그림 주소. 아직 그림이 없으면 `null` — 대신 무엇을 쓸지는 부르는 쪽이 정한다. */
export const getTripArt = (
  regionName: string | null,
  countryCode?: string | null,
  shape: TripArtShape = "card",
): string | null => {
  const folder = shape === "hero" ? "/trip-art/hero" : "/trip-art";
  const region = regionsList.find((r) => r.name === regionName);
  if (region && REGION_ART.has(region.id)) {
    return `${folder}/${region.id}.svg`;
  }

  const country = COUNTRY_ART[region?.countryCode ?? countryCode ?? ""];
  return country ? `${folder}/${country}.svg` : null;
};
