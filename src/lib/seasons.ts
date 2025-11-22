// Season translation utilities for Korean UI ↔ English database mapping

export type SeasonKorean = '봄' | '여름' | '가을' | '겨울';
export type SeasonEnglish = 'spring' | 'summer' | 'fall' | 'winter' | 'all';

// Korean to English translation mapping
export const KOREAN_TO_ENGLISH_SEASONS: Record<SeasonKorean, SeasonEnglish> = {
  '봄': 'spring',
  '여름': 'summer', 
  '가을': 'fall',
  '겨울': 'winter',
} as const;

// English to Korean translation mapping (for display purposes)
export const ENGLISH_TO_KOREAN_SEASONS: Record<SeasonEnglish, SeasonKorean | '전체'> = {
  'spring': '봄',
  'summer': '여름',
  'fall': '가을', 
  'winter': '겨울',
  'all': '전체',
} as const;

// Season display data with emojis (matches SeasonFilter component)
export const SEASON_DISPLAY_DATA = [
  { korean: '봄', english: 'spring', emoji: '🌸' },
  { korean: '여름', english: 'summer', emoji: '☀️' },
  { korean: '가을', english: 'fall', emoji: '🍂' }, 
  { korean: '겨울', english: 'winter', emoji: '❄️' },
] as const;

/**
 * Translates Korean season names to English for database queries
 * @param koreanSeasons Array of Korean season names
 * @returns Array of English season names
 */
export function translateSeasonsToEnglish(koreanSeasons: string[]): string[] {
  return koreanSeasons
    .map(season => KOREAN_TO_ENGLISH_SEASONS[season as SeasonKorean])
    .filter(Boolean);
}

/**
 * Translates English season names to Korean for display
 * @param englishSeasons Array of English season names  
 * @returns Array of Korean season names
 */
export function translateSeasonsToKorean(englishSeasons: string[]): string[] {
  return englishSeasons
    .map(season => ENGLISH_TO_KOREAN_SEASONS[season as SeasonEnglish])
    .filter(Boolean);
}

/**
 * Checks if a season value is valid Korean season
 * @param season Season value to check
 * @returns boolean
 */
export function isValidKoreanSeason(season: string): season is SeasonKorean {
  return season in KOREAN_TO_ENGLISH_SEASONS;
}

/**
 * Checks if a season value is valid English season
 * @param season Season value to check 
 * @returns boolean
 */
export function isValidEnglishSeason(season: string): season is SeasonEnglish {
  return season in ENGLISH_TO_KOREAN_SEASONS;
}