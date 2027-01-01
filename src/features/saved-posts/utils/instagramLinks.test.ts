import { describe, expect, it } from "vitest";
import { findInstagramLinks } from "./instagramLinks";

describe("findInstagramLinks", () => {
  it("글 속의 게시물·릴스 링크를 찾고 같은 게시물은 한 번만 돌려준다", () => {
    const links = findInstagramLinks(
      `이거 봐 https://www.instagram.com/reel/DfsGt_WvvsH/?igsh=abc==
       https://instagram.com/someone/p/DfjrEiDkuQX https://www.instagram.com/p/DfsGt_WvvsH/`,
    );
    expect(links.map(({ key }) => key)).toEqual(["DfsGt_WvvsH", "DfjrEiDkuQX"]);
  });

  it("게시물이 아니거나 다른 사이트면 빈 목록", () => {
    expect(
      findInstagramLinks(
        "https://www.instagram.com/someone/ https://evil.com/p/DfjrEiDkuQX/ 안녕",
      ),
    ).toEqual([]);
  });
});
