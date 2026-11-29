import { describe, it, expect } from "vitest";
import {
  buildPrompt,
  MAX_PLACES,
  MAX_TEXT_LENGTH,
  parseInstagramUrl,
  parseOgMeta,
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

const page = (title: string | null, description: string | null) =>
  `<html><head>${
    title !== null ? `<meta property="og:title" content="${title}" />` : ""
  }${
    description !== null
      ? `<meta property="og:description" content="${description}" />`
      : ""
  }</head><body></body></html>`;

describe("parseOgMeta", () => {
  it("og:title 에서 작성자와 캡션을 꺼낸다", () => {
    expect(
      parseOgMeta(page("산타 on Instagram: &quot;봉화 청량사 코스\n#청량산&quot;", null)),
    ).toEqual({ author: "산타", caption: "봉화 청량사 코스\n#청량산" });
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
    ).toEqual({ author: null, caption: "캡션 본문" });
  });

  it("캡션이 없는 게시물은 빈 캡션을 돌려준다", () => {
    expect(parseOgMeta(page("산타 on Instagram", null))).toEqual({
      author: "산타",
      caption: "",
    });
  });

  it("게시물 메타가 없으면 null", () => {
    expect(parseOgMeta("<html><head><title>Instagram</title></head></html>")).toBeNull();
    expect(parseOgMeta(page("Instagram", null))).toBeNull();
  });
});

describe("validatePlaces", () => {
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
      { name: "글리치 커피 오사카", hint: "Nakanoshima, Osaka" },
      { name: "코스시", hint: null },
      { name: "잇타이칸", hint: null },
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
    ).toEqual([{ name: "Mel Coffee", hint: null }]);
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
