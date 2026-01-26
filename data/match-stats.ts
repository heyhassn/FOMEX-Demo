/**
 * Match statistics data for stats menu
 */

export interface MatchStat {
  /** Arabic label */
  label: string
  /** Home team value */
  home: number
  /** Away team value */
  away: number
  /** Special stat type for formatting */
  type?: 'possession'
}

export const MATCH_STATS: MatchStat[] = [
  { label: "الإستحواذ", home: 45, away: 55, type: "possession" },
  { label: "التسديدات", home: 12, away: 8 },
  { label: "على المرمى", home: 6, away: 4 },
  { label: "التمريرات", home: 387, away: 421 },
  { label: "الأخطاء", home: 11, away: 14 },
]
