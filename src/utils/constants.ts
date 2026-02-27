/**
 * アプリケーション全体で使用する定数
 */

/**
 * チケット申込の当落結果
 */
export const TICKET_RESULT = {
  WAITING: 0,
  WON: 1,
  LOST: 2,
} as const;

export type TicketResultType = (typeof TICKET_RESULT)[keyof typeof TICKET_RESULT];

/**
 * 当落結果のラベル
 */
export function getResultLabel(result: number): string {
  switch (result) {
    case TICKET_RESULT.WAITING:
      return "待ち";
    case TICKET_RESULT.WON:
      return "当選";
    case TICKET_RESULT.LOST:
      return "落選";
    default:
      return "-";
  }
}

/**
 * 当落結果の選択肢
 */
export const RESULT_OPTIONS = [
  { value: TICKET_RESULT.WAITING, label: "待ち" },
  { value: TICKET_RESULT.WON, label: "当選" },
  { value: TICKET_RESULT.LOST, label: "落選" },
] as const;

/**
 * 支払状態の選択肢
 */
export const PAY_OPTIONS = [
  { value: false, label: "未" },
  { value: true, label: "済" },
] as const;

/**
 * 年の選択肢を生成（現在年から前後の範囲）
 */
export function generateYearOptions(range: number = 5): number[] {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: range * 2 + 1 }, (_, i) => currentYear - range + i);
}

/**
 * 月の選択肢（1-12）
 */
export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * 選択ボタンのスタイル
 */
export const SELECTION_BUTTON_STYLES = {
  selected: {
    backgroundColor: "#e6f3ff",
    borderColor: "#3399ff",
    color: "#3399ff",
  },
  unselected: {
    backgroundColor: "white",
    borderColor: "#d1d5db",
    color: "#374151",
  },
} as const;
