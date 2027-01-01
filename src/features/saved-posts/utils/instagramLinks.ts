// 서버(extract-post/lib.ts)의 parseInstagramUrl 이 최종 검증한다. 여기서는 글 속에서 후보만 찾는다.
const POST_LINK =
  /https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]{5,20})/gi;

export interface InstagramLink {
  /** saved_posts.source_key 와 같은 게시물 코드 */
  key: string;
  url: string;
}

/** 붙여넣거나 공유받은 글에서 인스타 게시물 링크를 모두 찾는다. 같은 게시물은 한 번만. */
export function findInstagramLinks(text: string): InstagramLink[] {
  const byKey = new Map<string, InstagramLink>();
  for (const [url, key] of text.matchAll(POST_LINK)) {
    if (!byKey.has(key)) byKey.set(key, { key, url });
  }
  return [...byKey.values()];
}
