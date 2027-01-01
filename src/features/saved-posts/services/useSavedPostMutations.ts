import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteSavedPost,
  extractPost,
  reextractPlaces,
  refreshThumbnail,
  updatePostPlaces,
} from "./api";
import { savedPostKeys } from "./useSavedPosts";
import type { SavedPlace, SavedPost } from "../types";

// 뮤테이션 뒤에 재조회하지 않는다. 받은 결과로 캐시를 직접 고친다.

export function useExtractPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: extractPost,
    onSuccess: (result) => {
      if (!result.ok || result.existing) return;
      // 목록을 아직 안 받았으면 그대로 둔다. 새 게시물 하나만 든 목록이 최신으로 굳는다.
      queryClient.setQueryData<SavedPost[]>(
        savedPostKeys.all,
        (prev) => prev && [result.post, ...prev],
      );
    },
  });
}

export function useUpdatePostPlaces() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, places }: { postId: string; places: SavedPlace[] }) =>
      updatePostPlaces(postId, places),
    onMutate: ({ postId, places }) => {
      const previous = queryClient.getQueryData<SavedPost[]>(savedPostKeys.all);
      queryClient.setQueryData<SavedPost[]>(savedPostKeys.all, (prev = []) =>
        prev.map((post) => (post.id === postId ? { ...post, places } : post)),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(savedPostKeys.all, context.previous);
      }
    },
  });
}

export function useReextractPlaces() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reextractPlaces,
    onSuccess: (result) => {
      if (!result.ok) return;
      queryClient.setQueryData<SavedPost[]>(savedPostKeys.all, (prev = []) =>
        prev.map((post) => (post.id === result.post.id ? result.post : post)),
      );
    },
  });
}

/** 썸네일이 안 뜬 게시물의 주소를 다시 받는다. 실패해도 화면은 글자만 보여 주면 되므로 조용히 넘어간다. */
export function useRefreshThumbnail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: refreshThumbnail,
    onSuccess: (refreshed) => {
      if (!refreshed) return;
      queryClient.setQueryData<SavedPost[]>(savedPostKeys.all, (prev = []) =>
        prev.map((post) => (post.id === refreshed.id ? refreshed : post)),
      );
    },
  });
}

export function useDeleteSavedPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSavedPost,
    onSuccess: (_data, postId) => {
      queryClient.setQueryData<SavedPost[]>(savedPostKeys.all, (prev = []) =>
        prev.filter((post) => post.id !== postId),
      );
    },
  });
}
