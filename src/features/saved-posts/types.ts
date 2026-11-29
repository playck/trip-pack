import type { Database } from "@/shared/types/database.type";

type SavedPostRow = Database["public"]["Tables"]["saved_posts"]["Row"];

/** 사용자가 후보 중에서 골라 확정한 실제 장소. '가고 싶은 곳'과 같은 구성. */
export interface ConfirmedPlace {
  placeId: string;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  category: string | null;
}

/** 게시물에서 뽑은 장소 한 곳. 확정 전에는 place 가 null. */
export interface SavedPlace {
  id: string;
  name: string;
  hint: string | null;
  place: ConfirmedPlace | null;
}

export type SavedPost = Omit<SavedPostRow, "places"> & { places: SavedPlace[] };

export type ExtractionStatus = "ok" | "empty" | "failed";

export type ExtractPostFailureCode =
  | "INVALID_URL"
  | "DAILY_LIMIT"
  | "CAPTION_UNAVAILABLE";

export type ExtractPostResult =
  | {
      ok: true;
      post: SavedPost;
      extraction: ExtractionStatus;
      existing: boolean;
    }
  | { ok: false; code: ExtractPostFailureCode };

/**
 * 장소 검색 후보 한 건. 구글의 공식 이름(displayName)은 상위 과금 등급이라 받지 않는다 —
 * 화면에는 주소를 보여 주고, 저장하는 이름은 캡션의 이름을 쓴다.
 */
export interface PlaceCandidate {
  placeId: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  types: string[];
}
