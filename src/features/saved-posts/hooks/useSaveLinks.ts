import { useCallback } from "react";
import { atom, useSetAtom } from "jotai";
import { toaster } from "@/shared/components/ui/toaster";
import { useExtractPost } from "../services/useSavedPostMutations";
import type { InstagramLink } from "../utils/instagramLinks";

/** 저장하는 중인 링크. 목록 화면이 자리표시 칸을 그린다. */
export const savingLinksAtom = atom<InstagramLink[]>([]);

const summarize = (saved: number, places: number, existing: number) => {
  if (saved === 0) return existing > 0 ? "이미 저장한 게시물이에요" : null;
  const post = saved > 1 ? `게시물 ${saved}개를 저장했어요` : "게시물을 저장했어요";
  return places > 0 ? `${post} · 장소 ${places}곳` : post;
};

/**
 * 링크를 화면을 막지 않고 하나씩 저장한다.
 * 처리가 끝난 것만 돌려준다 — 빠진 것(통신 실패·하루 한도)은 나중에 다시 시도할 수 있다.
 */
export function useSaveLinks() {
  const { mutateAsync } = useExtractPost();
  const setSaving = useSetAtom(savingLinksAtom);

  return useCallback(
    async (links: InstagramLink[]): Promise<InstagramLink[]> => {
      setSaving((prev) => [...prev, ...links]);

      const finished: InstagramLink[] = [];
      let saved = 0;
      let places = 0;
      let existing = 0;
      let problem: string | null = null;

      try {
        for (const link of links) {
          const result = await mutateAsync({ url: link.url, keepLink: true });
          if (!result.ok && result.code === "DAILY_LIMIT") {
            problem = "오늘은 더 저장할 수 없어요. 내일 다시 시도해 주세요";
            break;
          }
          if (!result.ok) problem = "읽을 수 없는 게시물이 있어요";
          else if (result.existing) existing += 1;
          else {
            saved += 1;
            places += result.post.places.length;
          }
          finished.push(link);
          setSaving((prev) => prev.filter((item) => item !== link));
        }
      } catch {
        problem = "저장하지 못한 게시물이 있어요. 잠시 후 다시 시도해 주세요";
      }
      setSaving((prev) => prev.filter((item) => !links.includes(item)));

      const summary = summarize(saved, places, existing);
      if (summary) toaster.create({ title: summary, type: "success", duration: 2500 });
      if (problem) toaster.create({ title: problem, type: "info", duration: 3000 });
      return finished;
    },
    [mutateAsync, setSaving],
  );
}
