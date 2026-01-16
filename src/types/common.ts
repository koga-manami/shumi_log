/**
 * 共通の型定義
 */

/**
 * タグの型定義
 */
export interface Tag {
  tag_id: string;
  name: string;
}

/**
 * フィルター条件の型定義
 */
export interface FilterParams {
  tagId: string | null;
  year: string | null;
  month: string | null;
  sort: "asc" | "desc";
}
