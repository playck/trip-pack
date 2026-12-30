import { BAGGAGE_POLICY_DATA } from "@/shared/data/baggagePolicyData";
import * as checkList from "@/shared/data/checkList";

const CHECKLIST_NAMES = Object.values(checkList)
  .filter((value) => Array.isArray(value))
  .flatMap((items) => items.map((item) => item.name));

const compact = (text: string) => text.toLowerCase().replace(/\s/g, "");
/** 자모로 풀면 "양마"가 "양말"의 앞부분이 되어 글자를 쓰는 중에도 찾는다 */
const toJamo = (text: string) => compact(text).normalize("NFD");

const CANDIDATES = [
  ...new Map(
    [
      ...CHECKLIST_NAMES,
      ...BAGGAGE_POLICY_DATA.flatMap((policy) => policy.keywords),
    ]
      .reverse()
      .map((name) => [compact(name), name] as const),
  ).values(),
]
  .reverse()
  .map((name) => ({ name, compact: compact(name), jamo: toJamo(name) }));

/**
 * 입력 중인 이름과 관련된 아이템 이름을 관련도순으로 최대 limit개 돌려준다.
 * 입력값으로 시작하는 것, 쓰는 중인 글자로 시작하는 것, 중간에 들어 있는 것 순서다.
 */
export function suggestItemNames(
  query: string,
  exclude: string[] = [],
  limit = 4,
): string[] {
  // 아직 글자가 안 된 끝의 자음·모음("양ㅁ")은 뺀다
  const typed = compact(query).replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, "");
  if (!typed) return [];

  const hidden = new Set([typed, ...exclude.map(compact)]);
  const jamo = toJamo(typed);
  // "여권"을 쓰다 "역"이 된 순간처럼, 받침이 다음 글자의 첫소리일 수 있다
  const withoutFinal = jamo.replace(/[\u11a8-\u11ff]$/, "");
  const rank = (c: (typeof CANDIDATES)[number]) => {
    if (c.compact.startsWith(typed)) return 0;
    if (c.jamo.startsWith(jamo)) return 1;
    if (c.jamo.includes(jamo)) return 2;
    return c.jamo.startsWith(withoutFinal) ? 3 : null;
  };

  return CANDIDATES.filter((c) => !hidden.has(c.compact))
    .flatMap((c) => {
      const r = rank(c);
      return r === null ? [] : [{ name: c.name, rank: r }];
    })
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((c) => c.name);
}
