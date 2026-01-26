/**
 * Camera angle options for multi-view feature
 */

export interface CameraAngle {
  id: number
  /** Arabic name displayed to user */
  name: string
  /** English subtitle */
  subtitle: string
  /** Whether this is the default active camera */
  active?: boolean
  /** Preview image path */
  image: string
}

export const CAMERA_ANGLES: CameraAngle[] = [
  {
    id: 1,
    name: "البث الرئيسي",
    subtitle: "Main Broadcast",
    active: true,
    image: "/camera-views/main.png"
  },
  {
    id: 2,
    name: "خلف المرمى",
    subtitle: "Behind Goal",
    image: "/camera-views/behind-goal.png"
  },
  {
    id: 3,
    name: "الزاوية التكتيكية",
    subtitle: "Tactical View",
    image: "/camera-views/tactical.png"
  },
  {
    id: 4,
    name: "المدرجات",
    subtitle: "Fan Cam",
    image: "/camera-views/fans.png"
  },
]
