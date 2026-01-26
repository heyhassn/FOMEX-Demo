/**
 * Video quality options for settings menu
 */

export interface QualityOption {
  id: string
  /** Arabic label */
  label: string
}

export const QUALITY_OPTIONS: QualityOption[] = [
  { id: 'max', label: 'قصـوى' },
  { id: 'high', label: 'عاليـة' },
  { id: 'medium', label: 'متوسطـة' },
  { id: 'low', label: 'منخفضـة' },
  { id: 'weak', label: 'ضعيفـة' },
  { id: 'auto', label: 'تلقائـي' },
]

/** Default quality setting */
export const DEFAULT_QUALITY = 'high'
