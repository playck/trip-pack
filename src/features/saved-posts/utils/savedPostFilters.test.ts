import { describe, it, expect } from "vitest";
import type { SavedPlace, SavedPost } from "../types";
import {
  filterPosts,
  getTripSuggestions,
  listCountries,
} from "./savedPostFilters";

const place = (id: string, over: Partial<SavedPlace> = {}): SavedPlace => ({
  id,
  name: id,
  hint: null,
  reason: null,
  country: "JP",
  city: "도쿄",
  place: null,
  ...over,
});

const post = (id: string, places: SavedPlace[], caption = ""): SavedPost => ({
  id,
  user_id: "u",
  source: "instagram",
  source_key: id,
  url: `https://www.instagram.com/p/${id}/`,
  author_name: null,
  caption,
  thumbnail_url: null,
  created_at: "",
  updated_at: "",
  places,
});

const confirmed = (placeId: string) => ({
  placeId,
  name: placeId,
  address: null,
  lat: null,
  lng: null,
  category: null,
});

const ids = (items: { place: SavedPlace }[]) => items.map((i) => i.place.id);

describe("listCountries", () => {
  it("게시물 수가 많은 나라부터, 한 게시물은 한 번만 센다", () => {
    expect(
      listCountries([
        post("1", [place("a", { country: "VN" })]),
        post("2", [place("b"), place("c")]),
        post("3", [place("d"), place("e", { country: null })]),
      ]),
    ).toEqual([
      { code: "JP", name: "일본", count: 2 },
      { code: "VN", name: "베트남", count: 1 },
    ]);
  });
});

describe("filterPosts", () => {
  const posts = [
    post("1", [place("이치란", { reason: "돈코츠 라멘" })], "도쿄 맛집"),
    post("2", [place("반미집", { country: "VN", city: "다낭" })]),
    post("3", [], "장소 없는 글"),
  ];

  it("나라로 거른다", () => {
    expect(filterPosts(posts, { country: "VN", query: "" }).map((p) => p.id)).toEqual(["2"]);
  });

  it("모든 단어가 캡션·장소·도시·이유·나라 어딘가에 있어야 한다", () => {
    const search = (query: string) =>
      filterPosts(posts, { country: null, query }).map((p) => p.id);
    expect(search("도쿄 라멘")).toEqual(["1"]);
    expect(search("베트남")).toEqual(["2"]);
    expect(search("도쿄 다낭")).toEqual([]);
    expect(search("  ")).toEqual(["1", "2", "3"]);
  });
});

describe("getTripSuggestions", () => {
  const posts = [
    post("1", [
      place("도쿄 카페"),
      place("오사카 카페", { city: "오사카" }),
      place("다낭 카페", { country: "VN", city: "다낭" }),
      place("나라 모름", { country: null }),
    ]),
    post("2", [place("담은 곳", { place: confirmed("g1") }), place("중복", { name: "도쿄 카페" })]),
  ];

  it("같은 나라만, 여행 도시를 먼저, 담은 곳과 중복은 뺀다", () => {
    const result = getTripSuggestions(posts, "jp-tokyo", new Set(["g1"]));
    expect(ids(result.nearby)).toEqual(["도쿄 카페"]);
    expect(ids(result.others)).toEqual(["오사카 카페"]);
  });

  it("나라 단위로 고른 여행은 그 나라 전체를 여행지로 본다", () => {
    const europe = [
      post("1", [
        place("루브르", { country: "FR", city: "파리" }),
        place("콜로세움", { country: "IT", city: "로마" }),
      ]),
    ];
    const result = getTripSuggestions(europe, "weu-france", new Set());
    expect(ids(result.nearby)).toEqual(["루브르"]);
    expect(result.others).toEqual([]);
  });

  it("여행지를 모르면 제안하지 않는다", () => {
    expect(getTripSuggestions(posts, null, new Set())).toEqual({ nearby: [], others: [] });
  });
});
