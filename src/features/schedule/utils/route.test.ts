import { describe, expect, it } from "vitest";

import type { Schedule } from "../types";
import {
  distanceMeters,
  formatDistance,
  getLegs,
  suggestRoute,
} from "./route";

/** 적도 위 한 줄. x 0.01도 ≈ 1.1km */
const place = (
  id: string,
  x: number | null,
  extra: Partial<Schedule> = {},
): Schedule =>
  ({
    id,
    place_id: `P_${id}`,
    place_name: id,
    latitude: x === null ? null : 0,
    longitude: x === null ? null : x / 100,
    start_time: null,
    ...extra,
  }) as Schedule;
const memo = (id: string) => place(id, null, { place_id: `MEMO_${id}` });
const ids = (schedules?: Schedule[]) => schedules?.map((s) => s.id).join("");

describe("거리", () => {
  it("서울역-남산타워 직선거리는 약 1.6km", () => {
    const meters = distanceMeters(
      { lat: 37.5547, lng: 126.9707 },
      { lat: 37.5512, lng: 126.9882 },
    );
    expect(meters).toBeGreaterThan(1550);
    expect(meters).toBeLessThan(1650);
  });

  it("1km 미만은 10m 단위, 100km 미만은 소수 첫째 자리", () => {
    expect(formatDistance(343)).toBe("340m");
    expect(formatDistance(996)).toBe("1km");
    expect(formatDistance(1840)).toBe("1.8km");
    expect(formatDistance(123456)).toBe("123km");
  });
});

describe("getLegs", () => {
  it("메모는 건너뛰고 앞 장소와 잇는다", () => {
    const legs = getLegs([place("a", 0), memo("m"), place("b", 1)]);
    expect([...legs.keys()]).toEqual(["b"]);
    expect(legs.get("b")?.from.id).toBe("a");
    expect(legs.get("b")?.meters).toBeCloseTo(1112, 0);
  });

  it("좌표 없는 장소가 끼면 그 앞뒤 거리는 알 수 없다", () => {
    expect(getLegs([place("a", 0), place("x", null), place("b", 1)]).size).toBe(
      0,
    );
  });

  it("좌표 0도 유효하고, 같은 자리의 장소는 뺀다", () => {
    expect(getLegs([place("a", 0), place("b", 0)]).size).toBe(0);
  });
});

describe("suggestRoute", () => {
  it("첫 장소는 두고 가장 짧은 순서를 찾는다", () => {
    const result = suggestRoute(
      [place("a", 0), place("c", 3), place("b", 1), place("d", 4)],
      false,
    );
    expect(ids(result?.schedules)).toBe("abcd");
    expect(result!.before).toBeGreaterThan(result!.after);
  });

  it("마지막 장소를 고정하면 그 자리에 둔다", () => {
    const day = [
      place("a", 0),
      place("c", 3),
      place("b", 1),
      place("e", 4),
      place("d", 0.1),
    ];
    expect(ids(suggestRoute(day, true)?.schedules)?.at(-1)).toBe("d");
    expect(ids(suggestRoute(day, false)?.schedules)).toBe("adbce");
  });

  it("메모는 앞 장소를 따라가고, 맨 앞 메모는 맨 앞에 남는다", () => {
    const result = suggestRoute(
      [memo("m"), place("a", 0), place("c", 3), memo("n"), place("b", 1), place("d", 4)],
      false,
    );
    expect(ids(result?.schedules)).toBe("mabcnd");
  });

  it("모든 순서를 따져 본 최단 거리와 같다", () => {
    const xs = [0, 7, 2, 9, 4, 1];
    const points = xs.map((x, i) =>
      place(String(i), x, { latitude: ((x * 5) % 7) / 100 }),
    );
    const length = (list: Schedule[]) =>
      [...getLegs(list).values()].reduce((sum, leg) => sum + leg.meters, 0);
    const permute = (list: Schedule[]): Schedule[][] =>
      list.length < 2
        ? [list]
        : list.flatMap((s, i) =>
            permute(list.filter((_, j) => j !== i)).map((rest) => [s, ...rest]),
          );
    const best = Math.min(
      ...permute(points.slice(1)).map((rest) => length([points[0], ...rest])),
    );
    expect(suggestRoute(points, false)?.after).toBeCloseTo(best, 3);
  });

  it("이미 짧거나, 좌표가 없는 장소·시간이 정해진 장소가 있으면 제안하지 않는다", () => {
    const messy = [place("a", 0), place("c", 3), place("b", 1)];
    expect(suggestRoute([place("a", 0), place("b", 1), place("c", 3)], false)).toBeNull();
    expect(suggestRoute([...messy, place("x", null)], false)).toBeNull();
    expect(
      suggestRoute([...messy, place("t", 2, { start_time: "10:00:00" })], false),
    ).toBeNull();
  });
});
