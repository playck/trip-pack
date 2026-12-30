import { useAtomValue } from "jotai";

import { appThemeAtom, isPlainTheme } from "@/shared/store/appThemeStore";

/** 지금 테마. `plain` 은 그림 없는 세 테마일 때만 값이 있다. */
export function useAppTheme() {
  const theme = useAtomValue(appThemeAtom);
  return { theme, plain: isPlainTheme(theme) ? theme : null };
}
