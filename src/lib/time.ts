/**
 * Korean-style time formatting utilities
 * As specified in Direction.md:
 * - Less than 1 hour: "00분전" (00 minutes ago)
 * - Less than 24 hours: "00시간 전" (00 hours ago)  
 * - Less than 7 days: "00일 전" (00 days ago)
 * - More than 7 days: Upload Date (YYYY.MM.DD)
 */

import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

/**
 * Format a date to Korean-style relative time or absolute date
 */
export function formatKoreanTime(date: Date | string | number): string {
  // Handle null, undefined, or invalid dates
  if (!date) {
    return '시간 정보 없음';
  }
  
  const targetDate = new Date(date);
  
  // Check if the date is valid
  if (isNaN(targetDate.getTime())) {
    return '시간 정보 없음';
  }
  
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();
  
  // Convert milliseconds to different units
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  // Less than 1 hour: "00분전"
  if (minutes < 60) {
    if (minutes < 1) {
      return '방금 전';
    }
    return `${minutes}분전`;
  }
  
  // Less than 24 hours: "00시간 전"
  if (hours < 24) {
    return `${hours}시간 전`;
  }
  
  // Less than 7 days: "00일 전"
  if (days < 7) {
    return `${days}일 전`;
  }
  
  // More than 7 days: Upload Date (YYYY.MM.DD)
  return format(targetDate, 'yyyy.MM.dd', { locale: ko });
}

/**
 * Format a date to Korean-style absolute date
 */
export function formatKoreanDate(date: Date | string | number): string {
  const targetDate = new Date(date);
  return format(targetDate, 'yyyy.MM.dd', { locale: ko });
}

/**
 * Format a date to Korean-style date with time
 */
export function formatKoreanDateTime(date: Date | string | number): string {
  const targetDate = new Date(date);
  return format(targetDate, 'yyyy.MM.dd HH:mm', { locale: ko });
}

/**
 * Format a date to Korean-style full date with day of week
 */
export function formatKoreanFullDate(date: Date | string | number): string {
  const targetDate = new Date(date);
  return format(targetDate, 'yyyy년 MM월 dd일 (E)', { locale: ko });
}

/**
 * Get a user-friendly Korean description of when something was posted
 */
export function getKoreanTimeDescription(date: Date | string | number): string {
  const targetDate = new Date(date);
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (minutes < 1) {
    return '방금 게시됨';
  } else if (minutes < 60) {
    return `${minutes}분 전 게시됨`;
  } else if (hours < 24) {
    return `${hours}시간 전 게시됨`;
  } else if (days < 7) {
    return `${days}일 전 게시됨`;
  } else {
    return `${formatKoreanDate(targetDate)}에 게시됨`;
  }
}

/**
 * Check if a date is today
 */
export function isToday(date: Date | string | number): boolean {
  const targetDate = new Date(date);
  const today = new Date();
  
  return (
    targetDate.getFullYear() === today.getFullYear() &&
    targetDate.getMonth() === today.getMonth() &&
    targetDate.getDate() === today.getDate()
  );
}

/**
 * Check if a date is within the last week
 */
export function isWithinLastWeek(date: Date | string | number): boolean {
  const targetDate = new Date(date);
  const now = new Date();
  const diff = now.getTime() - targetDate.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  return days < 7;
}

/**
 * Format time for display in lists (like posts, comments)
 */
export function formatListTime(date: Date | string | number): string {
  return formatKoreanTime(date);
}

/**
 * Format time for detailed view (like in post headers)
 */
export function formatDetailTime(date: Date | string | number): string {
  // Handle null, undefined, or invalid dates
  if (!date) {
    return '시간 정보 없음';
  }
  
  const targetDate = new Date(date);
  
  // Check if the date is valid
  if (isNaN(targetDate.getTime())) {
    return '시간 정보 없음';
  }
  
  const koreanTime = formatKoreanTime(date);
  
  // If we couldn't format the Korean time properly, return a basic format
  if (koreanTime === '시간 정보 없음') {
    return '시간 정보 없음';
  }
  
  const fullDate = formatKoreanDateTime(date);
  
  // If it's a relative time (contains Korean characters for time units)
  if (koreanTime.includes('분전') || koreanTime.includes('시간 전') || koreanTime.includes('일 전') || koreanTime === '방금 전') {
    return `${koreanTime} (${fullDate})`;
  }
  
  // If it's an absolute date, just return the Korean time format
  return koreanTime;
}