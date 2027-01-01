export const HEADER_HEIGHT = 50;
/** 짐·일정·경비 화면의 머리글. 이 세 화면은 공용 머리글 대신 이것 하나만 쓴다 */
export const TRIP_INFO_HEADER_HEIGHT = 56;

/** 화면 본문의 최대 폭. 넓은 창에서는 가운데에 놓인다 (__root) */
export const PAGE_MAX_WIDTH = 600;

/** 화면에 고정된 버튼을 넓은 창에서도 본문 오른쪽 끝에 맞춘다 */
export const FIXED_RIGHT = `max(24px, calc(50% - ${PAGE_MAX_WIDTH / 2 - 24}px))`;
