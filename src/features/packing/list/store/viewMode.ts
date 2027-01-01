/** 저장된 값이라 바꾸면 예전에 고른 방식이 풀린다 */
export type ViewMode = "그리드" | "일렬형식";

const STORAGE_KEY = "TRIP_PACK_VIEW_MODE";

export const getSavedViewMode = (): ViewMode =>
  localStorage.getItem(STORAGE_KEY) === "일렬형식" ? "일렬형식" : "그리드";

export const saveViewMode = (mode: ViewMode) =>
  localStorage.setItem(STORAGE_KEY, mode);
