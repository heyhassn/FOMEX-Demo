/**
 * Centralized TypeScript type definitions
 * All shared types should be defined here for better maintainability
 */

// =============================================================================
// VIDEO PLAYER TYPES
// =============================================================================

export interface VideoPlayerProps {
  /** URL of the video file to play */
  src: string
}

export type MenuType = 'none' | 'stats' | 'cameras' | 'audio' | 'shared' | 'settings'

// =============================================================================
// MENU TYPES
// =============================================================================

export interface MenuProps {
  /** Whether the menu is currently open */
  isOpen: boolean
  /** Callback when menu open state changes */
  onOpenChange: (open: boolean) => void
}

// =============================================================================
// CHAT TYPES
// =============================================================================

export interface ChatMessage {
  id: string
  username: string
  message: string
  timestamp: number
  badge?: 'mod'
  team?: 'home' | 'away'
  avatar?: string
}

export interface LiveChatProps {
  isOpen: boolean
  onClose: () => void
}

// =============================================================================
// FLOATING EMOJI TYPE
// =============================================================================

export interface FloatingEmoji {
  id: string
  emoji: string
  x: number
}
