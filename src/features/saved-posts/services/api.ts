import { supabase } from "@/shared/service/supabase/cilent";
import type { Database, Json } from "@/shared/types/database.type";
import type { ExtractPostResult, SavedPlace, SavedPost } from "../types";
import { parsePlaces } from "../utils/savedPlaces";

type SavedPostRow = Database["public"]["Tables"]["saved_posts"]["Row"];

const toSavedPost = (row: SavedPostRow): SavedPost => ({
  ...row,
  places: parsePlaces(row.places),
});

/** RLS 가 본인 행만 돌려준다. */
export const getSavedPosts = async (): Promise<SavedPost[]> => {
  const { data, error } = await supabase
    .from("saved_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data ?? []).map(toSavedPost);
};

const EXTRACT_FAILED = "게시물을 추가하지 못했습니다.";

export const extractPost = async (params: {
  url: string;
  text?: string;
}): Promise<ExtractPostResult> => {
  const { data, error } = await supabase.functions.invoke("extract-post", {
    body: params,
  });

  if (error) throw new Error(error.message || EXTRACT_FAILED);

  if (data?.ok === true && data.post) {
    return {
      ok: true,
      post: toSavedPost(data.post as SavedPostRow),
      extraction: data.extraction,
      existing: data.existing === true,
    };
  }

  if (data?.ok === false && typeof data.code === "string") {
    return { ok: false, code: data.code };
  }

  throw new Error(EXTRACT_FAILED);
};

/**
 * 만료된 썸네일 주소를 서버가 다시 받아 오게 한다.
 * 유효한 주소면 서버는 인스타에 묻지 않고 지금 행을 그대로 돌려준다.
 * 게시물이 없으면 null.
 */
export const refreshThumbnail = async (
  postId: string,
): Promise<SavedPost | null> => {
  const { data, error } = await supabase.functions.invoke("extract-post", {
    body: { action: "refresh", postId },
  });

  if (error) throw new Error(error.message || "썸네일을 불러오지 못했습니다.");

  return data?.ok === true && data.post
    ? toSavedPost(data.post as SavedPostRow)
    : null;
};

/** `select("id")` 로 0행을 에러로 만든다 — 권한이 없거나 이미 지워진 게시물. */
export const updatePostPlaces = async (
  postId: string,
  places: SavedPlace[],
): Promise<void> => {
  const { data, error } = await supabase
    .from("saved_posts")
    .update({ places: places as unknown as NonNullable<Json> })
    .eq("id", postId)
    .select("id");

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("게시물을 찾을 수 없어 저장하지 못했습니다.");
  }
};

export const deleteSavedPost = async (postId: string): Promise<void> => {
  const { data, error } = await supabase
    .from("saved_posts")
    .delete()
    .eq("id", postId)
    .select("id");

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("게시물을 찾을 수 없어 삭제하지 못했습니다.");
  }
};
