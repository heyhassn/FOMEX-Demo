/**
 * Match events data for Al-Ahli vs Al-Hilal (3-3)
 * Timestamps are synchronized with the match-summary.mp4 video
 */

export type EventType = 'goal' | 'yellow-card' | 'red-card' | 'missed-chance' | 'substitution' | 'var'

export interface MatchEvent {
  id: string
  type: EventType
  /** Seconds from start of video */
  timestamp: number
  /** Match minute display (e.g., "13'", "90+5'") */
  minute: string
  team: 'home' | 'away'
  playerName: string
  playerNumber: number
  description: string
}

/**
 * Demo match events synced with video timestamps
 * Al-Ahli (home) vs Al-Hilal (away) - Final: 3-3
 */
export const MATCH_EVENTS: MatchEvent[] = [
  // Video timestamp 02:49 (169s) - Goal 1 (Hilal)
  {
    id: '1',
    type: 'goal',
    timestamp: 169,
    minute: "13'",
    team: 'away',
    playerName: 'ثيو هيرنانديز',
    playerNumber: 19,
    description: 'هدف هلالي أول'
  },

  // Video timestamp 06:07 (367s) - Goal 2 (Hilal)
  {
    id: '2',
    type: 'goal',
    timestamp: 367,
    minute: "29'",
    team: 'away',
    playerName: 'مالكوم',
    playerNumber: 77,
    description: 'الهدف الثاني'
  },

  // Video timestamp 09:35 (575s) - Goal 3 (Hilal)
  {
    id: '3',
    type: 'goal',
    timestamp: 575,
    minute: "40'",
    team: 'away',
    playerName: 'مالكوم',
    playerNumber: 77,
    description: 'صاروخية - الهدف الثالث'
  },

  // Video timestamp 12:30 (750s) - Yellow Card (Ahli)
  {
    id: '4',
    type: 'yellow-card',
    timestamp: 750,
    minute: "65'",
    team: 'home',
    playerName: 'إيبانيز',
    playerNumber: 3,
    description: 'بطاقة صفراء'
  },

  // Video timestamp 15:12 (912s) - Goal 1 (Ahli)
  {
    id: '5',
    type: 'goal',
    timestamp: 912,
    minute: "75'",
    team: 'home',
    playerName: 'فراس البريكان',
    playerNumber: 20,
    description: 'هدف تقليص الفارق'
  },

  // Video timestamp 16:57 (1017s) - Goal 2 (Ahli)
  {
    id: '6',
    type: 'goal',
    timestamp: 1017,
    minute: "88'",
    team: 'home',
    playerName: 'إيفان توني',
    playerNumber: 17,
    description: 'رأسية الثاني'
  },

  // Video timestamp 17:33 (1053s) - Goal 3 (Ahli) - Equalizer!
  {
    id: '7',
    type: 'goal',
    timestamp: 1053,
    minute: "90+5'",
    team: 'home',
    playerName: 'ميريح ديميرال',
    playerNumber: 28,
    description: 'الريمونتادا - التعادل'
  },
]

/**
 * Player images mapping for fantasy toast notifications
 * Maps Arabic player names to image paths
 */
export const PLAYER_IMAGES: Record<string, string> = {
  'هيرنانديز': '/players/Theo Hernández.png',
  'مالكوم': '/players/Malcom.png',
  'توني': '/players/Ivan Toney.png',
  'ديميرال': '/players/Merih Demiral.png',
  'بنزيما': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Karim_Benzema_2022.jpg/800px-Karim_Benzema_2022.jpg',
  'البريكان': 'https://img.a.transfermarkt.technology/portrait/big/467773-1669288252.jpg?lm=1',
}

/** Default player image placeholder */
export const DEFAULT_PLAYER_IMAGE = "https://github.com/shadcn.png"

/**
 * Get player image URL based on player name
 * @param playerName - Arabic player name to search for
 * @returns Image URL or default placeholder
 */
export function getPlayerImage(playerName: string): string {
  for (const [key, url] of Object.entries(PLAYER_IMAGES)) {
    if (playerName.includes(key)) {
      return url
    }
  }
  return DEFAULT_PLAYER_IMAGE
}
