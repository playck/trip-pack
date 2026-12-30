import { getRegionById, toIsoCountryCode } from "@/shared/data/regions";
import type { PostPlace, SavedPost } from "../types";

const regionNames = new Intl.DisplayNames(["ko"], {
  type: "region",
  style: "short",
});

export const getCountryName = (code: string): string =>
  regionNames.of(code) ?? code;

const postCountries = (post: SavedPost) =>
  new Set(post.places.flatMap((place) => place.country ?? []));

/** 게시물이 많은 나라부터. */
export function listCountries(
  posts: SavedPost[],
): { code: string; name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const code of postCountries(post)) {
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }
  return [...counts]
    .map(([code, count]) => ({ code, name: getCountryName(code), count }))
    .sort((a, b) => b.count - a.count);
}

export function filterPosts(
  posts: SavedPost[],
  { country, query }: { country: string | null; query: string },
): SavedPost[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  return posts.filter((post) => {
    if (country && !postCountries(post).has(country)) return false;
    if (words.length === 0) return true;

    const text = [
      post.author_name,
      post.caption,
      ...post.places.flatMap((place) => [
        place.name,
        place.hint,
        place.city,
        place.reason,
        place.country && getCountryName(place.country),
        place.place?.address,
      ]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/**
 * 여행지와 같은 나라의 저장한 장소. 여행 도시와 맞는 곳을 nearby 로 먼저 돌려준다.
 * 이미 담은 곳은 빼고, 여러 게시물에 나온 같은 곳은 한 번만 넣는다.
 */
export function getTripSuggestions(
  posts: SavedPost[],
  regionId: string | null | undefined,
  addedPlaceIds: ReadonlySet<string | null>,
): { nearby: PostPlace[]; others: PostPlace[] } {
  const nearby: PostPlace[] = [];
  const others: PostPlace[] = [];
  const region = regionId ? getRegionById(regionId) : undefined;
  if (!region) return { nearby, others };

  const tripCountry = toIsoCountryCode(region.countryCode);
  const seen = new Set<string>();

  for (const post of posts) {
    for (const place of post.places) {
      if (place.country !== tripCountry) continue;
      if (place.place && addedPlaceIds.has(place.place.placeId)) continue;

      const key =
        place.place?.placeId ?? `${place.name}|${place.city ?? ""}`.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      // 여행지를 나라 단위로 고른 여행(프랑스 등)은 그 나라 전체가 여행지다.
      const isNearby =
        place.city?.includes(region.name) ||
        place.hint?.includes(region.name) ||
        getCountryName(tripCountry) === region.name;
      (isNearby ? nearby : others).push({ post, place });
    }
  }

  return { nearby, others };
}
