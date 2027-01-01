import { atom } from "jotai";

/** 여행별로 고른 분류. 편집 화면에 다녀와도 보던 분류로 돌아오게 한다. */
export const checklistTabAtom = atom<Record<string, string>>({});
