/** 화면 위에 놓이는 흰 카드. 바탕·테두리·모서리는 테마(styles/appTheme.css)가 정한다 */
export const cardSurface = {
  bg: "var(--tp-card-bg)",
  borderWidth: "1px",
  borderColor: "var(--tp-card-line)",
  borderRadius: "var(--tp-card-radius)",
} as const;
