import type { TripBasicInfo } from "../types";

export interface NamedTransfer {
  from: string;
  to: string;
  amount: number;
}

interface ExportSettlementParams {
  tripInfo: TripBasicInfo;
  totalAmount: number;
  memberCount: number;
  transfers: NamedTransfer[];
  excludedAmount: number;
  myPersonalAmount: number;
  myEstimatedTotal: number;
  exchangeRate?: number;
  currencySymbol?: string;
  showLocalCurrency?: boolean;
}

const formatAmount = (
  amount: number,
  exchangeRate: number,
  currencySymbol: string,
  showLocalCurrency: boolean,
): string => {
  if (showLocalCurrency && exchangeRate > 0) {
    const local = Math.round(amount / exchangeRate);
    return `${currencySymbol}${local.toLocaleString()}`;
  }
  return `${amount.toLocaleString()}원`;
};

export function formatSettlementToText(
  params: ExportSettlementParams,
): string {
  const {
    tripInfo,
    totalAmount,
    memberCount,
    transfers,
    excludedAmount,
    myPersonalAmount,
    myEstimatedTotal,
    exchangeRate = 0,
    currencySymbol = "",
    showLocalCurrency = false,
  } = params;

  const fmt = (n: number) =>
    formatAmount(n, exchangeRate, currencySymbol, showLocalCurrency);

  const title = tripInfo.title || "여행";
  const perPerson =
    memberCount > 0 ? Math.round(totalAmount / memberCount) : 0;

  let text = `💸 ${title} 정산 리포트\n`;
  text += `━━━━━━━━━━━━━━\n`;
  text += `💰 공동 경비 총액: ${fmt(totalAmount)}\n`;
  if (memberCount > 0) {
    text += `👥 분담 멤버: ${memberCount}명\n`;
    text += `💸 1인당 평균: ${fmt(perPerson)}\n`;
  }
  if (transfers.length > 0) {
    // 실제로 보낼 돈이라 현지 통화로 보는 중이어도 원화로 적는다
    text += `\n📮 보낼 돈\n`;
    transfers.forEach(({ from, to, amount }) => {
      text += ` • ${from} → ${to}: ${amount.toLocaleString()}원\n`;
    });
    text += `(경비를 적은 사람이 낸 것으로 계산했어요)\n`;
    if (excludedAmount > 0) {
      text += `(지금 일행이 아닌 사람이 적은 ${excludedAmount.toLocaleString()}원은 뺐어요)\n`;
    }
  }
  if (myPersonalAmount > 0) {
    text += `\n🔖 내 개인 지출: ${fmt(myPersonalAmount)}\n`;
    text += `💼 내 예상 총지출: ${fmt(myEstimatedTotal)}\n`;
  }

  return text;
}
