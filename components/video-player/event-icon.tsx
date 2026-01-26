"use client"

import {
  IconBallFootball,
  IconRectangleVertical,
  IconStar,
  IconArrowsExchange,
  IconDeviceTv,
} from "@tabler/icons-react"

import type { EventType } from "@/data/match-events"

interface EventIconProps {
  type: EventType
  className?: string
  filled?: boolean
}

export function EventIcon({ type, className, filled = false }: EventIconProps): JSX.Element | null {
  switch (type) {
    case 'goal':
      return <IconBallFootball className={className} />
    case 'yellow-card':
      return <IconRectangleVertical className={className} style={{ color: '#FACC15', fill: filled ? '#FACC15' : 'none' }} />
    case 'red-card':
      return <IconRectangleVertical className={className} style={{ color: '#EF4444', fill: filled ? '#EF4444' : 'none' }} />
    case 'missed-chance':
      return <IconStar className={className} style={{ fill: filled ? 'currentColor' : 'none' }} />
    case 'substitution':
      return <IconArrowsExchange className={className} />
    case 'var':
      return <IconDeviceTv className={className} />
    default:
      return null
  }
}
