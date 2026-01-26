/**
 * Commentator options for audio selection
 */

import { IconMicrophone } from "@tabler/icons-react"
import type { Icon } from "@tabler/icons-react"

export interface Commentator {
  id: number
  /** Commentator name */
  name: string
  /** Language code/label */
  lang: string
  /** Icon component */
  icon: Icon
}

export const COMMENTATORS: Commentator[] = [
  { id: 1, name: "فارس عوض", lang: "عربي", icon: IconMicrophone },
  { id: 2, name: "عبد الله الحربي", lang: "عربي", icon: IconMicrophone },
  { id: 3, name: "John Francis", lang: "EN", icon: IconMicrophone },
]
