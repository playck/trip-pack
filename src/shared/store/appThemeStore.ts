import { atomWithStorage } from "jotai/utils";

/**
 * - `basic` 사진과 예전부터 쓰던 색(처음 쓰는 테마)
 * - `card` 흰 카드, `mono` 흑백과 큰 글자, `widget` 진한 색 위젯
 * - `art` 여행지 그림
 */
export type AppTheme = "basic" | "card" | "mono" | "widget" | "art";

/** 큰 그림이나 사진 없이 글자와 배치로만 꾸미는 테마 */
export type PlainTheme = Exclude<AppTheme, "art" | "basic">;

export const isPlainTheme = (theme: AppTheme): theme is PlainTheme =>
  theme !== "art" && theme !== "basic";

/**
 * 화면 테마. 색은 `styles/appTheme.css` 가 `<html data-app-theme>` 로 갈아 끼우고,
 * 그림이나 배치처럼 색으로 안 되는 차이만 컴포넌트가 이 값을 읽는다.
 *
 * `getOnInit: true` 가 없으면 고른 테마 대신 `basic` 이 먼저 깜빡인다.
 */
export const appThemeAtom = atomWithStorage<AppTheme>(
  "trip-pack-app-theme",
  "basic",
  undefined,
  { getOnInit: true },
);
