import dayjs from "dayjs";

const ORDINALS = ["첫", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

interface PhraseParams {
  region: string | null;
  phase: "before" | "during" | "after";
  dayNumber: number;
}

/** 흑백 테마 홈의 큰 제목. 여행지가 없으면 null (여행 이름을 대신 쓴다) */
export function getTripHeadline({
  region,
  phase,
  dayNumber,
}: PhraseParams): string | null {
  if (!region || phase === "after") return null;
  if (phase === "during") {
    const ordinal = ORDINALS[dayNumber - 1];
    return `${region}에서\n${ordinal ? `${ordinal} 번째 날` : `${dayNumber}일째`}`;
  }
  const left = 1 - dayNumber;
  return left === 1
    ? `${region} 여행이\n내일이에요`
    : `${region}까지\n${left}일 남았어요`;
}

/** 여행 날짜 중 오늘 둘레의 며칠. 긴 여행도 한 줄에 들어가게 자른다 */
export function getDaysAround(
  startDate: string,
  endDate: string | null,
  dayNumber: number,
  size = 5,
) {
  const start = dayjs(startDate);
  const total = dayjs(endDate ?? startDate).diff(start, "day") + 1;
  const count = Math.min(total, size);
  const first = Math.min(
    Math.max(0, dayNumber - 1 - Math.floor(size / 2)),
    total - count,
  );

  return Array.from({ length: count }, (_, i) => {
    const date = start.add(first + i, "day");
    const day = first + i + 1;
    return {
      key: date.format("YYYY-MM-DD"),
      weekday: WEEKDAYS[date.day()],
      date: date.date(),
      isToday: day === dayNumber,
      isPast: day < dayNumber,
    };
  });
}

/** 나라 코드를 국기 글자로. "JP" → 🇯🇵 */
export function countryFlag(code: string | null): string | null {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)),
  );
}
