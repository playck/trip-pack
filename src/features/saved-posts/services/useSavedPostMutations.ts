import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSavedPost, extractPost, updatePostPlaces } from "./api";
import { savedPostKeys } from "./useSavedPosts";
import type { SavedPlace, SavedPost } from "../types";

// 뮤테이션 뒤에 재조회하지 않는다. 받은 결과로 캐시를 직접 고친다.

export function useExtractPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: extractPost,
    onSuccess: (result) => {
      if (!result.ok || result.existing) return;
      queryClient.setQueryData<SavedPost[]>(savedPostKeys.all, (prev = []) => [
        result.post,
        ...prev,
      ]);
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
