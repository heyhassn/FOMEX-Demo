/**
 * Application constants
 * Centralized magic numbers and configuration values
 */

// =============================================================================
// VIDEO PLAYER CONSTANTS
// =============================================================================

/** Starting point for demo playback in seconds (4 minutes into video) */
export const DEMO_START_POINT = 240

/** Delay before hiding controls when video is playing (ms) */
export const CONTROLS_HIDE_DELAY = 3000

/** Threshold in seconds to consider viewer "at live edge" */
export const LIVE_EDGE_THRESHOLD = 3

/** Threshold in seconds to consider viewer "watching history" (not live) */
export const HISTORY_THRESHOLD = 5

/** Window in seconds to detect event triggers */
export const EVENT_TRIGGER_WINDOW = 0.5

/** Duration to show fantasy toast notification (ms) */
export const FANTASY_TOAST_DURATION = 5000

/** Delay before closing menu to prevent ghost clicks (ms) */
export const MENU_CLOSE_DEBOUNCE = 200

// =============================================================================
// FANTASY POINTS
// =============================================================================

export const FANTASY_POINTS = {
  goal: 6,
  yellowCard: -1,
  redCard: -3,
  missedChance: -2,
  substitution: 0,
} as const

// =============================================================================
// MENU HEIGHTS (in pixels)
// =============================================================================

/**
 * Fixed heights for menu containers
 * These ensure consistent animation and layout
 */
export const MENU_HEIGHTS = {
  /** Camera selection menu - shows 2x2 grid of camera angles */
  camera: 244,
  /** Match statistics menu - shows team comparison stats */
  stats: 440,
  /** Audio/commentary menu - commentator selection + balance slider */
  audio: 290,
  /** Shared viewing menu - participant list with voice indicators */
  shared: 338,
  /** Quality settings menu - video quality options */
  settings: 280,
  /** Collapsed menu button size */
  collapsed: 44,
} as const

// =============================================================================
// TEAM CONFIGURATION
// =============================================================================

export const TEAM_COLORS = {
  home: { primary: "#059669", secondary: "#10b981", name: "الأهلي" },
  away: { primary: "#2563eb", secondary: "#3b82f6", name: "الهلال" },
} as const

// =============================================================================
// CHAT CONFIGURATION
// =============================================================================

/** Emoji reactions available in chat */
export const REACTIONS = ["⚽", "🔥", "👏", "😱", "❤️", "🎉"] as const

/** Maximum messages to keep in chat history */
export const MAX_CHAT_MESSAGES = 50

/** Interval range for auto-generating demo messages (ms) */
export const DEMO_MESSAGE_INTERVAL = {
  min: 1500,
  max: 3000,
} as const

/** Initial batch of messages to show on chat open */
export const INITIAL_MESSAGE_COUNT = 5

/** Delay before showing poll in chat (ms) */
export const POLL_SHOW_DELAY = 2000
