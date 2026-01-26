/**
 * Avatar utilities for generating consistent user avatars
 * Used across video-overlays and live-chat components
 */

export const AVATAR_COLORS = [
  { name: 'Green', text: 'text-[#00bc6d]', bg: 'bg-[#00bc6d]/25' },
  { name: 'Fuchsia', text: 'text-[#ff00b5]', bg: 'bg-[#ff00b5]/25' },
  { name: 'Yellow', text: 'text-[#ffba00]', bg: 'bg-[#ffba00]/25' },
  { name: 'Maron', text: 'text-[#ffb79d]', bg: 'bg-[#ffb79d]/25' },
  { name: 'Violet', text: 'text-[#a700ff]', bg: 'bg-[#a700ff]/25' },
  { name: 'Sea', text: 'text-[#82dbe6]', bg: 'bg-[#82dbe6]/25' },
  { name: 'Blue', text: 'text-[#0068ff]', bg: 'bg-[#0068ff]/25' },
  { name: 'Taupe', text: 'text-[#e6d1ad]', bg: 'bg-[#e6d1ad]/25' },
] as const

export type AvatarColor = typeof AVATAR_COLORS[number]

/**
 * Extracts initials from a username
 * Handles Arabic names, underscores, and hyphens
 * @param name - The username to extract initials from
 * @returns Up to 2 character initials
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/[\s_-]+/)
  if (parts.length === 0) return ""
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase()
}

/**
 * Generates a consistent avatar color based on username hash
 * Same name always produces the same color
 * @param name - The username to generate color for
 * @returns Avatar color object with text and bg classes
 */
export function getAvatarColor(name: string): AvatarColor {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length
  return AVATAR_COLORS[index]
}
