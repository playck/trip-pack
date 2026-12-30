interface SettlementExpense {
  amount: number;
  is_personal: boolean;
  created_by: string | null;
}

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

export interface Settlement {
  transfers: Transfer[];
  /** 멤버별로 낸 공동 경비 합계 */
  paidByMember: Map<string, number>;
  /** 지금 일행이 아닌 사람이 적어서 계산에서 뺀 금액 */
  excludedAmount: number;
}

/**
 * 공동 경비를 똑같이 나눴을 때 누가 누구에게 얼마를 보내면 되는지 계산한다.
 * 적은 사람(created_by)을 낸 사람으로 본다.
 */
export function calculateSettlement(
  expenses: SettlementExpense[],
  memberIds: string[],
): Settlement {
  const paidByMember = new Map(memberIds.map((id) => [id, 0]));
  let excludedAmount = 0;
  let total = 0;

  expenses.forEach(({ amount, is_personal, created_by }) => {
    if (is_personal) return;
    const paid = created_by ? paidByMember.get(created_by) : undefined;
    if (created_by === null || paid === undefined) {
      excludedAmount += amount;
      return;
    }
    paidByMember.set(created_by, paid + amount);
    total += amount;
  });

  const share = memberIds.length > 0 ? total / memberIds.length : 0;
  const balances = [...paidByMember].map(([id, paid]) => ({
    id,
    left: paid - share,
  }));
  const creditors = balances
    .filter((b) => b.left > 0)
    .sort((a, b) => b.left - a.left);
  const debtors = balances
    .filter((b) => b.left < 0)
    .sort((a, b) => a.left - b.left);

  // ponytail: 큰 금액끼리 짝짓는 방식이라 최대 (인원 - 1)번. 항상 최소 횟수는 아니다
  const transfers: Transfer[] = [];
  let c = 0;
  let d = 0;
  while (c < creditors.length && d < debtors.length) {
    const amount = Math.min(creditors[c].left, -debtors[d].left);
    // 1원 미만은 나눗셈 끝수라 보낼 돈으로 치지 않는다
    if (Math.round(amount) >= 1) {
      transfers.push({
        from: debtors[d].id,
        to: creditors[c].id,
        amount: Math.round(amount),
      });
    }
    creditors[c].left -= amount;
    debtors[d].left += amount;
    if (creditors[c].left < 0.5) c += 1;
    if (debtors[d].left > -0.5) d += 1;
  }

  return { transfers, paidByMember, excludedAmount };
}
