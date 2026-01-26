import type { EventType } from "@/data/match-events"

/**
 * Get Tailwind color classes for event type
 */
export function getEventColor(type: EventType): string {
  switch (type) {
    case 'goal':
      return 'bg-white text-black'
    case 'yellow-card':
      return 'bg-yellow-400 text-black'
    case 'red-card':
      return 'bg-red-500 text-white'
    case 'missed-chance':
      return 'bg-neutral-400 text-black'
    case 'substitution':
      return 'bg-green-500 text-white'
    case 'var':
      return 'bg-blue-500 text-white'
    default:
      return 'bg-white text-black'
  }
}

/**
 * Get Arabic label for event type
 */
export function getEventLabel(type: EventType): string {
  switch (type) {
    case 'goal':
      return 'هدف'
    case 'yellow-card':
      return 'بطاقة صفراء'
    case 'red-card':
      return 'بطاقة حمراء'
    case 'missed-chance':
      return 'فرصة'
    case 'substitution':
      return 'تبديل'
    case 'var':
      return 'تقنية الفيديو'
    default:
      return ''
  }
}
