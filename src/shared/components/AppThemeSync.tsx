import { useLayoutEffect } from "react";
import { useAtomValue } from "jotai";

import { appThemeAtom } from "@/shared/store/appThemeStore";

const ART_FONT_ID = "app-theme-art-font";
const ART_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap";

/** 고른 테마를 `<html>` 에 표시한다. 그림 테마 글꼴은 그 테마를 쓸 때만 받는다. */
export default function AppThemeSync() {
  const theme = useAtomValue(appThemeAtom);

  useLayoutEffect(() => {
    document.documentElement.dataset.appTheme = theme;

    if (theme !== "art" || document.getElementById(ART_FONT_ID)) return;
    const link = document.createElement("link");
    link.id = ART_FONT_ID;
    link.rel = "stylesheet";
    link.href = ART_FONT_URL;
    document.head.appendChild(link);
  }, [theme]);

  return null;
}
