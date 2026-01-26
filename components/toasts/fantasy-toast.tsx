"use client"

import { motion } from "framer-motion"
import { toast } from "sonner"

export interface FantasyToastProps {
  title?: string
  playerName: string
  points?: number
  playerImage?: string
  type?: 'goal' | 'yellow-card' | 'red-card' | 'assist'
}

interface ToastConfig {
  headerBg: string
  accentColor: string
  textColor: string
  defaultTitle?: string
}

const TOAST_CONFIGS: Record<string, ToastConfig> = {
  'goal': {
    headerBg: "bg-[#191e1c]",
    accentColor: "bg-[#06ff76]",
    textColor: "text-[#191e1c]",
  },
  'yellow-card': {
    headerBg: "bg-[#191e1c]",
    accentColor: "bg-[#FFD700]",
    textColor: "text-[#191e1c]",
    defaultTitle: "بطاقة صفراء"
  },
  'red-card': {
    headerBg: "bg-[#191e1c]",
    accentColor: "bg-[#FF4444]",
    textColor: "text-white",
    defaultTitle: "بطاقة حمراء"
  },
  'assist': {
    headerBg: "bg-[#191e1c]",
    accentColor: "bg-[#3B82F6]",
    textColor: "text-white",
    defaultTitle: "صناعة هدف"
  }
}

const DEFAULT_CONFIG: ToastConfig = {
  headerBg: "bg-[#191e1c]",
  accentColor: "bg-[#06ff76]",
  textColor: "text-[#191e1c]",
}

export function FantasyToastContent({
  title = "لاعبك سجّل هدفًــا!",
  playerName,
  points = 50,
  playerImage = "https://github.com/shadcn.png",
  type = 'goal'
}: FantasyToastProps): JSX.Element {

  const config = TOAST_CONFIGS[type] || DEFAULT_CONFIG
  const displayTitle = title === "لاعبك سجّل هدفًــا!" && type !== 'goal' ? config.defaultTitle : title

  return (
    <div className="w-[340px] flex flex-col overflow-hidden font-sans" dir="rtl">

      {/* Header */}
      <div className={`h-[32px] ${config.headerBg} flex items-center justify-start pr-4 relative z-10`}>
        <p className="text-[#eef2f7] text-[16px] font-medium leading-none tracking-wide pt-1">
          {displayTitle}
        </p>
      </div>

      {/* Body Row (Squares Structure) */}
      <div className="h-[80px] flex flex-row relative z-10 gap-0 bg-white">

        {/* Right Square: Player Image */}
        <div className="w-[80px] h-[80px] shrink-0 bg-black relative z-20">
          <img
            src={playerImage}
            alt={playerName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Left Column: Points & Info */}
        <div className="flex-1 flex flex-col h-full relative z-10">

          {/* Top Row: Points Box (Right) & Label (Left) */}
          <div className="h-[40px] w-full flex flex-row">
            {/* Points Box - appears on Right (next to image) in RTL */}
            <div className={`w-[60px] h-full shrink-0 ${config.accentColor} flex items-center justify-center`}>
              <span className={`text-[28px] font-bold font-sans ${config.textColor} tracking-tight`}>
                {points}
              </span>
            </div>

            {/* Label - appears on Left */}
            <div className="flex-1 h-full flex items-center justify-start pr-3">
              <span className="text-[#191e1c] text-[15px] font-medium leading-none">
                مجموع النقاط
              </span>
            </div>
          </div>

          {/* Bottom Row: Player Name */}
          <div className="h-[40px] w-full flex items-center justify-start pr-3 border-t border-gray-100/10">
            <span className="text-[#191e1c] text-[19px] font-medium leading-none truncate w-full text-right">
              {playerName}
            </span>
          </div>

        </div>

      </div>

      {/* Footer Progress */}
      <div className="h-[10px] w-full bg-white/10 flex flex-row-reverse relative">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: 5, ease: "linear" }}
          className={`h-full ${config.accentColor}`}
        />
      </div>

    </div>
  )
}

/**
 * Show a fantasy toast notification using Sonner
 */
export function showFantasyToast(
  props: FantasyToastProps & { id?: string } = { playerName: "كريم بنزيما", points: 50, type: 'goal' }
): void {
  toast.custom(
    () => <FantasyToastContent {...props} />,
    {
      id: props.id,
      duration: 5000,
      position: "top-center",
      style: {
        background: 'transparent',
        border: 'none',
        boxShadow: 'none',
        padding: 0,
        margin: 0,
        width: 'auto',
      },
    }
  )
}
