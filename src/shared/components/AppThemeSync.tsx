import { useLayoutEffect } from "react";
import { useAtomValue } from "jotai";

import { appThemeAtom, isPlainTheme } from "@/shared/store/appThemeStore";

const ART_FONT = {
  id: "app-theme-art-font",
  url: "https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap",
};
/** 화면에 나온 글자가 든 조각만 받는 버전이라 전체 글꼴을 한 번에 받지 않는다 */
const PLAIN_FONT = {
  id: "app-theme-plain-font",
  url: "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css",
};

/** 고른 테마를 `<html>` 에 표시한다. 글꼴은 그 테마를 쓸 때만 받는다. */
export default function AppThemeSync() {
  const theme = useAtomValue(appThemeAtom);

  useLayoutEffect(() => {
    document.documentElement.dataset.appTheme = theme;

    const font =
      theme === "art" ? ART_FONT : isPlainTheme(theme) ? PLAIN_FONT : null;
    if (!font || document.getElementById(font.id)) return;
    const link = document.createElement("link");
    link.id = font.id;
    link.rel = "stylesheet";
    link.href = font.url;
    document.head.appendChild(link);
  }, [theme]);

  return null;
}
