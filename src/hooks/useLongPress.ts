"use client";

import { useRef, useCallback } from "react";

interface UseLongPressOptions {
  onLongPress: () => void;
  onShortPress?: () => void;
  delay?: number;
}

interface UseLongPressHandlers {
  onTouchStart: () => void;
  onTouchEnd: () => void;
  onTouchMove: () => void;
  onMouseDown: () => void;
  onMouseUp: () => void;
  onMouseLeave: () => void;
}

/**
 * ロングプレス検出用のカスタムフック
 * @param options - ロングプレスとショートプレスのコールバック、遅延時間
 * @returns タッチ/マウスイベントハンドラー
 */
export function useLongPress({
  onLongPress,
  onShortPress,
  delay = 1500,
}: UseLongPressOptions): UseLongPressHandlers {
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const handleStart = useCallback(() => {
    isLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true;
      onLongPress();
    }, delay);
  }, [onLongPress, delay]);

  const handleEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!isLongPress.current && onShortPress) {
      onShortPress();
    }
  }, [onShortPress]);

  const handleCancel = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  return {
    onTouchStart: handleStart,
    onTouchEnd: handleEnd,
    onTouchMove: handleCancel,
    onMouseDown: handleStart,
    onMouseUp: handleEnd,
    onMouseLeave: handleCancel,
  };
}
