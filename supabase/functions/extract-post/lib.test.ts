import { describe, it, expect } from "vitest";
import {
  buildPrompt,
  isThumbnailExpired,
  MAX_PLACES,
  MAX_TEXT_LENGTH,
  mergePlaces,
  parseInstagramUrl,
  parseOgMeta,
  sanitizeThumbnailUrl,
  validatePlaces,
} from "./lib";

describe("parseInstagramUrl", () => {
  it("릴스 링크에서 코드를 꺼내고 추적용 꼬리표를 버린다", () => {
    expect(
      parseInstagramUrl(
        "https://www.instagram.com/reel/DfsGt_WvvsH/?utm_source=ig_web_copy_link&avpt=abc",
      ),
    ).toEqual({
      key: "DfsGt_WvvsH",
      url: "https://www.instagram.com/p/DfsGt_WvvsH/",
    });
  });

  it("게시물·계정 접두 경로·모바일 호스트를 받는다", () => {
    expect(parseInstagramUrl("https://www.instagram.com/p/DfjrEiDkuQX/")?.key).toBe("DfjrEiDkuQX");
    expect(parseInstagramUrl("https://www.instagram.com/aaasan_/p/DfjrEiDkuQX/")?.key).toBe("DfjrEiDkuQX");
    expect(parseInstagramUrl("http://m.instagram.com/reels/DfjrEiDkuQX")?.key).toBe("DfjrEiDkuQX");
    expect(parseInstagramUrl("  https://instagram.com/tv/DfjrEiDkuQX/  ")?.key).toBe("DfjrEiDkuQX");
  });

  it("인스타가 아닌 호스트를 거절한다", () => {
    expect(parseInstagramUrl("https://instagram.com.evil.com/p/DfjrEiDkuQX/")).toBeNull();
    expect(parseInstagramUrl("https://evil.com/?u=https://www.instagram.com/p/DfjrEiDkuQX/")).toBeNull();
    expect(parseInstagramUrl("javascript:alert(1)")).toBeNull();
  });

  it("게시물이 아닌 경로와 글자를 거절한다", () => {
    expect(parseInstagramUrl("https://www.instagram.com/matdori.world/")).toBeNull();
    expect(parseInstagramUrl("https://www.instagram.com/explore/")).toBeNull();
    expect(parseInstagramUrl("https://www.instagram.com/share/reel/BAbcDEF123/")).toBeNull();
    expect(parseInstagramUrl("도쿄 맛집")).toBeNull();
    expect(parseInstagramUrl("")).toBeNull();
  });
});

const page = (
  title: string | null,
  description: string | null,
  image: string | null = null,
) =>
  `<html><head>${
    title !== null ? `<meta property="og:title" content="${title}" />` : ""
  }${
    description !== null
      ? `<meta property="og:description" content="${description}" />`
      : ""
  }${
    image !== null ? `<meta property="og:image" content="${image}" />` : ""
  }</head><body></body></html>`;

const THUMBNAIL =
  "https://scontent-ssn1-1.cdninstagram.com/v/t51/1_n.jpg?stp=dst-jpg&oe=6B102CFD";

describe("parseOgMeta", () => {
  it("og:title 에서 작성자와 캡션을 꺼낸다", () => {
    expect(
      parseOgMeta(page("산타 on Instagram: &quot;봉화 청량사 코스\n#청량산&quot;", null)),
    ).toEqual({
      author: "산타",
      caption: "봉화 청량사 코스\n#청량산",
      image: null,
    });
  });

  it("캡션 안의 따옴표와 엔티티를 복원한다", () => {
    expect(
      parseOgMeta(
        page("A on Instagram: &quot;그는 &quot;최고&quot;라고 했다 &#x1f35c; &amp; 끝&quot;", null),
      )?.caption,
    ).toBe('그는 "최고"라고 했다 🍜 & 끝');
  });

  it("og:title 형식이 다르면 og:description 에서 캡션을 꺼낸다", () => {
    expect(
      parseOgMeta(
        page(
          "Instagram",
          "1,058 likes, 0 comments - aaasan_ on November 10, 2026: &quot;캡션 본문&quot;. ",
        ),
      ),
    ).toEqual({ author: null, caption: "캡션 본문", image: null });
  });

  it("캡션이 없는 게시물은 빈 캡션을 돌려준다", () => {
    expect(parseOgMeta(page("산타 on Instagram", null))).toEqual({
      author: "산타",
      caption: "",
      image: null,
    });
  });

  it("og:image 의 썸네일 주소를 엔티티를 풀어 돌려준다", () => {
    expect(
      parseOgMeta(
        page(
          "A on Instagram: &quot;캡션&quot;",
          null,
          THUMBNAIL.replace(/&/g, "&amp;"),
        ),
      )?.image,
    ).toBe(THUMBNAIL);
  });

  it("인스타 CDN 이 아닌 이미지 주소는 버린다", () => {
    expect(
      parseOgMeta(
        page("A on Instagram: &quot;캡션&quot;", null, "https://evil.com/a.jpg"),
      )?.image,
    ).toBeNull();
  });

  it("게시물 메타가 없으면 null", () => {
    expect(parseOgMeta("<html><head><title>Instagram</title></head></html>")).toBeNull();
    expect(parseOgMeta(page("Instagram", null))).toBeNull();
  });
});

const EMPTY = { hint: null, reason: null, country: null, city: null };

describe("validatePlaces", () => {
  it("이유·나라·도시를 정제하고 두 글자가 아닌 나라 코드는 버린다", () => {
    expect(
      validatePlaces({
        places: [
          { name: "이치란", reason: " 돈코츠 라멘 ", country: "jp", city: "후쿠오카" },
          { name: "루브르", reason: "", country: "France", city: 3 },
        ],
      }),
    ).toEqual([
      { ...EMPTY, name: "이치란", reason: "돈코츠 라멘", country: "JP", city: "후쿠오카" },
      { ...EMPTY, name: "루브르" },
    ]);
  });

  it("이름과 단서를 다듬어 돌려준다", () => {
    expect(
      validatePlaces({
        places: [
          { name: "  글리치 커피 오사카 ", hint: " Nakanoshima, Osaka " },
          { name: "코스시", hint: "" },
          { name: "잇타이칸" },
        ],
      }),
    ).toEqual([
      { ...EMPTY, name: "글리치 커피 오사카", hint: "Nakanoshima, Osaka" },
      { ...EMPTY, name: "코스시" },
      { ...EMPTY, name: "잇타이칸" },
    ]);
  });

  it("형식이 어긋난 항목을 버리고 이름 중복을 제거한다", () => {
    expect(
      validatePlaces({
        places: [
          { name: "Mel Coffee" },
          { name: "mel coffee" },
          { name: 123 },
          { name: "   " },
          "문자열",
          null,
        ],
      }),
    ).toEqual([{ ...EMPTY, name: "Mel Coffee" }]);
  });

  it("최대 개수와 길이를 지킨다", () => {
    const many = Array.from({ length: 60 }, (_, i) => ({ name: `장소 ${i}` }));
    expect(validatePlaces({ places: many })).toHaveLength(MAX_PLACES);

    const [long] = validatePlaces({
      places: [{ name: "가".repeat(300), hint: "나".repeat(500) }],
    });
    expect(long.name).toHaveLength(100);
    expect(long.hint).toHaveLength(200);
  });

  it("형식이 아예 다르면 빈 배열", () => {
    expect(validatePlaces(null)).toEqual([]);
    expect(validatePlaces("text")).toEqual([]);
    expect(validatePlaces({ places: "x" })).toEqual([]);
  });
});

describe("buildPrompt", () => {
  it("게시물 글을 구분 태그로 감싸고 길이를 자른다", () => {
    const prompt = buildPrompt("가".repeat(MAX_TEXT_LENGTH + 100));
    expect(prompt.startsWith("<post>\n")).toBe(true);
    expect(prompt.endsWith("\n</post>")).toBe(true);
    expect(prompt).toHaveLength(MAX_TEXT_LENGTH + "<post>\n\n</post>".length);
  });
});

describe("sanitizeThumbnailUrl", () => {
  it("인스타·페이스북 CDN 의 https 주소만 그대로 통과시킨다", () => {
    expect(sanitizeThumbnailUrl(THUMBNAIL)).toBe(THUMBNAIL);
    expect(
      sanitizeThumbnailUrl("https://scontent.xx.fbcdn.net/v/a.jpg?oe=1"),
    ).toBe("https://scontent.xx.fbcdn.net/v/a.jpg?oe=1");
  });

  it("그 밖의 주소는 null", () => {
    expect(sanitizeThumbnailUrl("http://scontent.cdninstagram.com/a.jpg")).toBeNull();
    expect(sanitizeThumbnailUrl("https://cdninstagram.com.evil.com/a.jpg")).toBeNull();
    expect(sanitizeThumbnailUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeThumbnailUrl("not a url")).toBeNull();
    expect(sanitizeThumbnailUrl(null)).toBeNull();
  });
});

describe("isThumbnailExpired", () => {
  const expiresAt = parseInt("6B102CFD", 16);

  it("oe 시각 전이면 유효, 지나면 만료", () => {
    expect(isThumbnailExpired(THUMBNAIL, expiresAt - 1)).toBe(false);
    expect(isThumbnailExpired(THUMBNAIL, expiresAt)).toBe(true);
    expect(isThumbnailExpired(THUMBNAIL, expiresAt + 100)).toBe(true);
  });

  it("주소가 없거나 만료 시각을 읽을 수 없으면 만료로 본다", () => {
    expect(isThumbnailExpired(null, 0)).toBe(true);
    expect(isThumbnailExpired("https://scontent.cdninstagram.com/a.jpg", 0)).toBe(true);
    expect(isThumbnailExpired("https://scontent.cdninstagram.com/a.jpg?oe=zz", 0)).toBe(true);
    expect(isThumbnailExpired("not a url", 0)).toBe(true);
  });
});

describe("mergePlaces", () => {
  const extracted = [
    { ...EMPTY, name: "이치란", country: "JP" },
    { ...EMPTY, name: "새 가게" },
  ];

  it("같은 이름은 id 와 확정 위치를 지키고 새 정보를 더한다", () => {
    const place = { placeId: "g1", name: "이치란" };
    const [kept, added] = mergePlaces(
      [{ id: "a", name: "이치란 ", hint: null, place }],
      extracted,
      () => "new",
    );
    expect(kept).toMatchObject({ id: "a", country: "JP", place });
    expect(added).toMatchObject({ id: "new", name: "새 가게", place: null });
  });

  it("이번에 안 나온 장소는 확정한 것만 남긴다", () => {
    const merged = mergePlaces(
      [
        { id: "a", name: "확정", place: { placeId: "g1" } },
        { id: "b", name: "미확정", place: null },
      ],
      extracted,
      () => "new",
    );
    expect(merged.map((item) => item.name)).toEqual(["이치란", "새 가게", "확정"]);
  });
});
