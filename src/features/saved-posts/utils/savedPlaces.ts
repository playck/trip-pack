import type { CreateWishlistParams } from "@/features/schedule/types";
import type { ConfirmedPlace, SavedPlace } from "../types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toNullableString = (value: unknown) =>
  typeof value === "string" ? value : null;

const toNullableNumber = (value: unknown) =>
  typeof value === "number" ? value : null;

const parseConfirmed = (value: unknown): ConfirmedPlace | null => {
  if (!isRecord(value)) return null;
  if (typeof value.placeId !== "string" || typeof value.name !== "string") {
    return null;
  }
  return {
    placeId: value.placeId,
    name: value.name,
    address: toNullableString(value.address),
    lat: toNullableNumber(value.lat),
    lng: toNullableNumber(value.lng),
    category: toNullableString(value.category),
  };
};

/** DB 의 jsonb 는 모양을 보장하지 않는다. 읽을 때 한 번 정제한다. */
export function parsePlaces(value: unknown): SavedPlace[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item): SavedPlace[] => {
    if (!isRecord(item)) return [];
    if (typeof item.id !== "string" || typeof item.name !== "string") return [];
    return [
      {
        id: item.id,
        name: item.name,
        hint: toNullableString(item.hint),
        place: parseConfirmed(item.place),
      },
    ];
  });
}

export function buildSearchQuery(
  place: Pick<SavedPlace, "name" | "hint">,
): string {
  return [place.name, place.hint].filter(Boolean).join(" ");
}

export function confirmPlace(
  places: SavedPlace[],
  placeId: string,
  confirmed: ConfirmedPlace,
): SavedPlace[] {
  return places.map((item) =>
    item.id === placeId ? { ...item, place: confirmed } : item,
  );
}

export function addConfirmedPlace(
  places: SavedPlace[],
  confirmed: ConfirmedPlace,
  id: string,
): SavedPlace[] {
  const alreadyThere = places.some(
    (item) => item.place?.placeId === confirmed.placeId,
  );
  if (alreadyThere) return places;

  return [...places, { id, name: confirmed.name, hint: null, place: confirmed }];
}

export function removePlace(places: SavedPlace[], placeId: string): SavedPlace[] {
  return places.filter((item) => item.id !== placeId);
}

export function countPlaces(places: SavedPlace[]): {
  total: number;
  confirmed: number;
} {
  return {
    total: places.length,
    confirmed: places.filter((item) => item.place !== null).length,
  };
}

export function toWishlistParams(
  tripId: string,
  place: ConfirmedPlace,
  postUrl: string,
): CreateWishlistParams {
  return {
    tripId,
    placeId: place.placeId,
    placeName: place.name,
    ...(place.address ? { placeAddress: place.address } : {}),
    ...(place.lat !== null ? { latitude: place.lat } : {}),
    ...(place.lng !== null ? { longitude: place.lng } : {}),
    notes: postUrl,
    ...(place.category ? { category: place.category } : {}),
  };
}
