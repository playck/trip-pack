import { describe, it, expect } from "vitest";
import {
  addConfirmedPlace,
  buildSearchQuery,
  confirmPlace,
  countPlaces,
  parsePlaces,
  removePlace,
  toWishlistParams,
} from "./savedPlaces";
import type { ConfirmedPlace, SavedPlace } from "../types";

const confirmed: ConfirmedPlace = {
  placeId: "ChIJ-glitch",
  name: "GLITCH COFFEE OSAKA",
  address: "3-chome-2-4 Nakanoshima, Kita Ward, Osaka",
  lat: 34.6937,
  lng: 135.4959,
  category: "cafe",
};

const places: SavedPlace[] = [
  { id: "a", name: "글리치 커피 오사카", hint: "Nakanoshima, Osaka", place: null },
  { id: "b", name: "아오마 커피", hint: null, place: null },
];

describe("parsePlaces", () => {
  it("형식이 맞는 원소만 남긴다", () => {
    expect(
      parsePlaces([
        { id: "a", name: "글리치", hint: "오사카", place: null },
        { id: "b", name: "확정", hint: null, place: confirmed },
        { id: "c", name: 1 },
        { name: "id 없음" },
        "문자열",
        null,
      ]),
    ).toEqual([
      { id: "a", name: "글리치", hint: "오사카", place: null },
      { id: "b", name: "확정", hint: null, place: confirmed },
    ]);
  });

  it("place 모양이 어긋나면 미확정으로 되돌린다", () => {
    expect(
      parsePlaces([{ id: "a", name: "글리치", hint: null, place: { name: "x" } }]),
    ).toEqual([{ id: "a", name: "글리치", hint: null, place: null }]);
  });

  it("배열이 아니면 빈 배열", () => {
    expect(parsePlaces(null)).toEqual([]);
    expect(parsePlaces({})).toEqual([]);
  });
});

describe("buildSearchQuery", () => {
  it("이름과 단서를 이어 붙인다", () => {
    expect(buildSearchQuery(places[0])).toBe("글리치 커피 오사카 Nakanoshima, Osaka");
  });

  it("단서가 없으면 이름만", () => {
    expect(buildSearchQuery(places[1])).toBe("아오마 커피");
  });
});

describe("confirmPlace", () => {
  it("해당 장소에만 확정 정보를 넣고 원본은 바꾸지 않는다", () => {
    const next = confirmPlace(places, "a", confirmed);
    expect(next[0].place).toEqual(confirmed);
    expect(next[1].place).toBeNull();
    expect(places[0].place).toBeNull();
  });
});

describe("addConfirmedPlace", () => {
  it("확정된 장소를 끝에 추가한다", () => {
    const next = addConfirmedPlace(places, confirmed, "new");
    expect(next).toHaveLength(3);
    expect(next[2]).toEqual({
      id: "new",
      name: "GLITCH COFFEE OSAKA",
      hint: null,
      place: confirmed,
    });
  });

  it("이미 확정된 같은 장소가 있으면 추가하지 않는다", () => {
    const withConfirmed = confirmPlace(places, "a", confirmed);
    expect(addConfirmedPlace(withConfirmed, confirmed, "new")).toHaveLength(2);
  });
});

describe("removePlace", () => {
  it("해당 장소를 뺀다", () => {
    expect(removePlace(places, "a").map((p) => p.id)).toEqual(["b"]);
  });
});

describe("countPlaces", () => {
  it("전체와 확정 개수를 센다", () => {
    expect(countPlaces(confirmPlace(places, "a", confirmed))).toEqual({
      total: 2,
      confirmed: 1,
    });
  });
});

describe("toWishlistParams", () => {
  it("'가고 싶은 곳' 추가 입력으로 바꾸고 메모에 게시물 주소를 넣는다", () => {
    expect(
      toWishlistParams("trip-1", confirmed, "https://www.instagram.com/p/DZ9mTGkzzd4/"),
    ).toEqual({
      tripId: "trip-1",
      placeId: "ChIJ-glitch",
      placeName: "GLITCH COFFEE OSAKA",
      placeAddress: "3-chome-2-4 Nakanoshima, Kita Ward, Osaka",
      latitude: 34.6937,
      longitude: 135.4959,
      notes: "https://www.instagram.com/p/DZ9mTGkzzd4/",
      category: "cafe",
    });
  });

  it("없는 값은 빼고 넘긴다", () => {
    expect(
      toWishlistParams(
        "trip-1",
        { ...confirmed, address: null, lat: null, lng: null, category: null },
        "https://www.instagram.com/p/x/",
      ),
    ).toEqual({
      tripId: "trip-1",
      placeId: "ChIJ-glitch",
      placeName: "GLITCH COFFEE OSAKA",
      notes: "https://www.instagram.com/p/x/",
    });
  });
});
