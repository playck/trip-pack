import { describe, expect, it } from "vitest";
import { calculateSettlement } from "./settlement";

const paid = (
  created_by: string | null,
  amount: number,
  is_personal = false,
) => ({ created_by, amount, is_personal });

describe("calculateSettlement", () => {
  it("한 명이 다 냈으면 나머지가 각자 몫을 보낸다", () => {
    const { transfers } = calculateSettlement(
      [paid("a", 90000)],
      ["a", "b", "c"],
    );
    expect(transfers).toEqual([
      { from: "b", to: "a", amount: 30000 },
      { from: "c", to: "a", amount: 30000 },
    ]);
  });

  it("여러 명이 냈으면 낸 돈을 뺀 차액만 보낸다", () => {
    const { transfers } = calculateSettlement(
      [paid("a", 60000), paid("b", 30000)],
      ["a", "b", "c"],
    );
    expect(transfers).toEqual([{ from: "c", to: "a", amount: 30000 }]);
  });

  it("송금은 인원보다 적은 횟수로 끝나고, 보낸 뒤 모두의 부담이 반올림 오차 안에서 같다", () => {
    const ids = ["a", "b", "c", "d", "e", "f", "g"];
    const amounts = [100000, 33333, 7, 0, 12345, 88888, 1];
    const { transfers } = calculateSettlement(
      ids.map((id, i) => paid(id, amounts[i])),
      ids,
    );
    expect(transfers.length).toBeLessThan(ids.length);

    const share = amounts.reduce((s, n) => s + n, 0) / ids.length;
    ids.forEach((id, i) => {
      const burden = transfers.reduce(
        (s, t) =>
          s + (t.from === id ? t.amount : 0) - (t.to === id ? t.amount : 0),
        amounts[i],
      );
      expect(Math.abs(burden - share)).toBeLessThanOrEqual(ids.length / 2);
    });
  });

  it("딱 나눠떨어지지 않아도 1원짜리 송금을 만들지 않는다", () => {
    const { transfers } = calculateSettlement(
      [paid("a", 10000), paid("b", 10000), paid("c", 10001)],
      ["a", "b", "c"],
    );
    expect(transfers).toEqual([]);
  });

  it("개인 경비는 빼고, 지금 일행이 아닌 사람이 적은 경비는 따로 알려준다", () => {
    const result = calculateSettlement(
      [
        paid("a", 20000),
        paid("b", 5000, true),
        paid("gone", 7000),
        paid(null, 3000),
      ],
      ["a", "b"],
    );
    expect(result.transfers).toEqual([{ from: "b", to: "a", amount: 10000 }]);
    expect(result.excludedAmount).toBe(10000);
  });

  it("멤버 목록이 아직 없으면 빈 결과를 준다", () => {
    expect(calculateSettlement([paid("a", 1000)], []).transfers).toEqual([]);
  });
});
