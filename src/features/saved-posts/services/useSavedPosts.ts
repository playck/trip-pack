import { useQuery } from "@tanstack/react-query";
import { getSavedPosts } from "./api";

export const savedPostKeys = {
  all: ["savedPosts"] as const,
};

// 오프라인 영속은 하지 않는다 — persistFilter 가 여행 범위 키만 허용하고,
// 개인 데이터라 계정별 분리 저장이 먼저 필요하다.
export const useSavedPosts = () =>
  useQuery({
    queryKey: savedPostKeys.all,
    queryFn: getSavedPosts,
  });
