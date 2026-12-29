import { regionsList } from "@/shared/data/regions";

/** 그림이 있는 여행지. 파일은 `public/trip-art/{이름}.svg`. */
const REGION_ART = new Set(["jp-osaka", "vn-danang", "kr-jeju", "th-bangkok"]);
/** 도시 그림이 없을 때 쓰는 나라 그림 */
const COUNTRY_ART: Record<string, string> = { FR: "fr", VN: "vn" };

/** 여행지 그림 주소. 아직 그림이 없으면 `null` — 부르는 쪽이 사진으로 대신한다. */
export const getTripArt = (
  regionName: string | null,
  countryCode?: string | null,
): string | null => {
  const region = regionsList.find((r) => r.name === regionName);
  if (region && REGION_ART.has(region.id)) return `/trip-art/${region.id}.svg`;

  const country = COUNTRY_ART[region?.countryCode ?? countryCode ?? ""];
  return country ? `/trip-art/${country}.svg` : null;
};
