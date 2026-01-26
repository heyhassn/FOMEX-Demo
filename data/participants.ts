/**
 * Shared viewing participants data
 */

export interface Participant {
  id: number
  name: string
  team: 'home' | 'away'
  isMe?: boolean
  avatar?: string
}

export const PARTICIPANTS: Participant[] = [
  { id: 1, name: "أنت", team: "home", isMe: true },
  { id: 2, name: "فيصل", team: "away" },
  { id: 3, name: "سعود", team: "home" },
  { id: 4, name: "بندر", team: "away" },
]

/**
 * Share options for invite modal
 */
export interface ShareOption {
  id: string
  /** Arabic label */
  label: string
  /** Tabler icon component */
  icon: React.ComponentType<{ className?: string }>
  /** Background color class */
  color: string
  /** Icon color class */
  iconColor: string
}

import {
  IconBrandWhatsapp,
  IconBrandFacebook,
  IconBrandX,
  IconMail
} from "@tabler/icons-react"

export const SHARE_OPTIONS: ShareOption[] = [
  { id: 'whatsapp', label: 'واتساب', icon: IconBrandWhatsapp, color: 'bg-[#25D366]', iconColor: 'text-white' },
  { id: 'facebook', label: 'فيسبوك', icon: IconBrandFacebook, color: 'bg-[#1877F2]', iconColor: 'text-white' },
  { id: 'x', label: 'X', icon: IconBrandX, color: 'bg-white', iconColor: 'text-black' },
  { id: 'email', label: 'بريد', icon: IconMail, color: 'bg-[#6b7280]', iconColor: 'text-white' },
]

/** Demo share link for invite modal */
export const DEMO_SHARE_LINK = "https://app.thmanyah.com/party/we23234"
