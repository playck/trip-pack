import type { Schedule } from "../types";
import { isMemo } from "./scheduleHelpers";

interface Point {
  lat: number;
  lng: number;
}

export interface Leg {
  from: Schedule;
  meters: number;
}

export interface RouteSuggestion {
  schedules: Schedule[];
  before: number;
  after: number;
}

const EARTH_RADIUS_M = 6_371_000;
/** 같은 건물 안 장소에 "10m"를 붙이지 않는다 */
const MIN_LEG_METERS = 50;
/** 이만큼은 줄어야 순서를 바꿀 이유가 된다 */
const MIN_SAVED_METERS = 500;
const MIN_SAVED_RATIO = 0.1;
// ponytail: 모든 순서를 따지는 방식이라 12곳까지만. 더 많은 날도 필요하면 2-opt 근사로 바꾼다
const MAX_PLACES = 12;

const toPoint = (schedule: Schedule): Point | null =>
  schedule.latitude != null && schedule.longitude != null
    ? { lat: schedule.latitude, lng: schedule.longitude }
    : null;

/** 두 지점의 직선거리(m) */
export function distanceMeters(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function formatDistance(meters: number): string {
  const rounded = Math.round(meters / 10) * 10;
  if (rounded < 1000) return `${rounded}m`;
  const km = meters / 1000;
  return `${km < 100 ? Number(km.toFixed(1)) : Math.round(km)}km`;
}

/** 도착 장소 id → 바로 앞 장소에서 오는 구간. 메모는 건너뛴다 */
export function getLegs(schedules: Schedule[]): Map<string, Leg> {
  const legs = new Map<string, Leg>();
  let from: Schedule | null = null;
  for (const to of schedules) {
    if (isMemo(to)) continue;
    const start = from && toPoint(from);
    const end = toPoint(to);
    if (from && start && end) {
      const meters = distanceMeters(start, end);
      if (meters >= MIN_LEG_METERS) legs.set(to.id, { from, meters });
    }
    from = to;
  }
  return legs;
}

/** 0번에서 출발해 모두 한 번씩 들르는 가장 짧은 순서 (Held–Karp) */
function shortestOrder(points: Point[], keepLast: boolean): number[] {
  const n = points.length;
  const dist = points.map((a) => points.map((b) => distanceMeters(a, b)));
  const size = 1 << n;
  const cost = Array.from({ length: size }, () =>
    new Array<number>(n).fill(Infinity),
  );
  const prev = Array.from({ length: size }, () => new Array<number>(n).fill(-1));
  cost[1][0] = 0;

  for (let visited = 1; visited < size; visited++) {
    for (let at = 0; at < n; at++) {
      if (cost[visited][at] === Infinity) continue;
      for (let next = 1; next < n; next++) {
        if (visited & (1 << next)) continue;
        const nextVisited = visited | (1 << next);
        const nextCost = cost[visited][at] + dist[at][next];
        if (nextCost < cost[nextVisited][next]) {
          cost[nextVisited][next] = nextCost;
          prev[nextVisited][next] = at;
        }
      }
    }
  }

  let visited = size - 1;
  let at = keepLast ? n - 1 : cost[visited].indexOf(Math.min(...cost[visited]));
  const order: number[] = [];
  while (at !== -1) {
    order.unshift(at);
    const before = prev[visited][at];
    visited ^= 1 << at;
    at = before;
  }
  return order;
}

/**
 * 첫 장소를 그대로 두고 이동 거리가 짧아지는 순서를 제안한다.
 * 메모는 바로 앞 장소를 따라간다. 줄어드는 거리가 작으면 null.
 */
export function suggestRoute(
  schedules: Schedule[],
  keepLast: boolean,
): RouteSuggestion | null {
  const lead: Schedule[] = [];
  const stops: { point: Point; items: Schedule[] }[] = [];
  for (const schedule of schedules) {
    if (isMemo(schedule)) {
      (stops.at(-1)?.items ?? lead).push(schedule);
      continue;
    }
    const point = toPoint(schedule);
    // 위치를 모르거나 시간이 정해진 장소가 있으면 거리만으로 순서를 정할 수 없다
    if (!point || schedule.start_time) return null;
    stops.push({ point, items: [schedule] });
  }
  if (stops.length < 3 || stops.length > MAX_PLACES) return null;

  const length = (order: number[]) =>
    order
      .slice(1)
      .reduce(
        (sum, to, i) =>
          sum + distanceMeters(stops[order[i]].point, stops[to].point),
        0,
      );
  const order = shortestOrder(
    stops.map((stop) => stop.point),
    keepLast,
  );
  const before = length(stops.map((_, i) => i));
  const after = length(order);
  const saved = before - after;
  if (saved < MIN_SAVED_METERS || saved < before * MIN_SAVED_RATIO) return null;

  return {
    schedules: [...lead, ...order.flatMap((i) => stops[i].items)],
    before,
    after,
  };
}

/** 숙소로 돌아오거나 공항·역으로 끝나는 날은 마지막 장소를 옮기면 안 된다 */
export function endsAtFixedPlace(schedules: Schedule[]): boolean {
  const places = schedules.filter((schedule) => !isMemo(schedule));
  const last = places.at(-1);
  if (!last || places.length < 2) return false;
  return (
    last.category === "stay" ||
    last.category === "transport" ||
    last.place_id === places[0].place_id
  );
}
