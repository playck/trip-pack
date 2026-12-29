import { atomWithStorage } from "jotai/utils";

/** `basic` = 지금까지의 색·사진, `art` = 여행지 그림 테마. */
export type AppTheme = "basic" | "art";

/**
 * 화면 테마. 색은 `styles/appTheme.css` 가 `<html data-app-theme>` 로 갈아 끼우고,
 * 그림처럼 색으로 안 되는 차이만 컴포넌트가 이 값을 읽는다.
 *
 * `getOnInit: true` 가 없으면 첫 화면이 기본 테마로 깜빡인다.
 */
export const appThemeAtom = atomWithStorage<AppTheme>(
  "trip-pack-app-theme",
  "basic",
  undefined,
  { getOnInit: true },
);
