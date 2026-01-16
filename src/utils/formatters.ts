/**
 * 日付フォーマット関連のユーティリティ関数
 */

/**
 * 日付文字列をYYYY/MM/DD形式にフォーマット（UTC）
 */
export function formatDateUTC(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

/**
 * 日付文字列をM/D形式にフォーマット（文字列パース）
 */
export function formatDateShort(dateString: string | null): string {
  if (!dateString) return "-";
  const parts = dateString.split("-");
  if (parts.length !== 3) return "-";
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  return `${month}/${day}`;
}

/**
 * 日付文字列をYYYY/MM/DD HH時形式にフォーマット（ローカル時間）
 */
export function formatDateTimeWithHour(dateStr: string | null): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  return `${year}/${month}/${day} ${hours}時`;
}

/**
 * 日付文字列をYYYY-MM-DDTHH:00形式にフォーマット（datetime-local用）
 */
export function formatDateTimeToHourInput(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:00`;
}

/**
 * 今日の日付をYYYY-MM-DD形式で取得
 */
export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * 今日の日付をYYYY-MM-DDTHH:00形式で取得（デフォルト18時）
 */
export function getTodayDateTimeString(defaultHour: number = 18): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const hours = String(defaultHour).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:00`;
}
