"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  IconVideo,
  IconVolume,
  IconUsers,
  IconTrophy,
  IconCheck,
  IconMicrophone,
  IconMicrophoneOff,
  IconHeadphones,
  IconUserPlus,
  IconBrandWhatsapp,
  IconLink,
  IconRadar,
  IconBallFootball,
  IconChartBar,
  IconShare, // Ensure these are imported
  IconChevronLeft,
  IconSettings
} from "@tabler/icons-react"
import { Menu } from "bloom-menu" // Move import up
import { AudioBalanceSlider } from "./audio-balance-slider"

import { AlAhlyLogo } from "./alahly"
import { AlHilalLogo } from "./alhilal"

// Team colors
const TEAM_COLORS = {
  home: { primary: "#059669", secondary: "#10b981", name: "الأهلي" },
  away: { primary: "#2563eb", secondary: "#3b82f6", name: "الهلال" }
}

// Camera angle data
const CAMERA_ANGLES = [
  { id: 1, name: "البث الرئيسي", subtitle: "Main Broadcast", active: true },
  { id: 2, name: "خلف المرمى", subtitle: "Behind Goal" },
  { id: 3, name: "الزاوية التكتيكية", subtitle: "Tactical View" },
  { id: 4, name: "المدرجات", subtitle: "Fan Cam" },
]

// --- Menu Heights Configuration ---
// Edit these numbers to change the height of each menu
const MENU_HEIGHTS = {
  camera: 840,
  stats: 400,
  audio: 420,
  shared: 350,
  settings: 300,
}

// --- Camera Menu ---
export function CameraMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [selectedCamera, setSelectedCamera] = useState(1)

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container 
              className={`z-50 overflow-hidden transition-colors ${
                isOpen 
                  ? 'bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl' 
                  : 'bg-transparent hover:bg-white/10'
              }`}
              menuRadius={24}
              buttonRadius={24}
              buttonSize={{ width: 44, height: 44 }}
              menuWidth={300}
              style={{ 
                height: MENU_HEIGHTS.camera,
                transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            >
            <div className="flex flex-col">
              <Menu.Trigger>
                <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                    <IconVideo className="w-5 h-5" />
                </div>
              </Menu.Trigger>
              
              {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <h3 className="text-white font-bold text-base">زوايا الكاميرا</h3>
                      </div>
                    </div>
                  </div>

                  {/* Camera Grid */}
                  <div className="p-3 grid grid-cols-2 gap-2.5">
                    {CAMERA_ANGLES.map((camera) => (
                      <Menu.Item
                        key={camera.id}
                        onSelect={() => setSelectedCamera(camera.id)}
                        className={`relative aspect-video rounded-xl overflow-hidden transition-all active:scale-95 cursor-pointer outline-none ${
                          selectedCamera === camera.id
                            ? "ring-2 ring-white shadow-lg shadow-white/10"
                            : "ring-1 ring-white/10"
                        }`}
                      >
                        {/* Background */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${
                          camera.id === 1 ? "from-emerald-600/80 via-emerald-900/80 to-black" :
                          camera.id === 2 ? "from-blue-600/80 via-blue-900/80 to-black" :
                          camera.id === 3 ? "from-purple-600/80 via-purple-900/80 to-black" :
                          "from-orange-600/80 via-orange-900/80 to-black"
                        }`} />

                        {/* Live badge */}
                        {camera.id === 1 && (
                          <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-600 px-1.5 py-0.5 rounded text-[10px]">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                            <span className="font-bold text-white">LIVE</span>
                          </div>
                        )}

                        {/* Selection indicator */}
                        {selectedCamera === camera.id && (
                          <div className="absolute top-2 left-2 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                            <IconCheck className="w-3 h-3 text-black" strokeWidth={3} />
                          </div>
                        )}

                        {/* Label */}
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
                          <p className="text-white text-xs font-bold leading-tight">{camera.name}</p>
                        </div>
                      </Menu.Item>
                    ))}
                  </div>
                </div>
              </Menu.Content>
              )}
            </div>
        </Menu.Container>
      </Menu.Root>
    </div>
  )
}

// Stats data
const MATCH_STATS = [
  { label: "الإستحواذ", home: 45, away: 55, type: "possession" },
  { label: "التسديدات", home: 12, away: 8 },
  { label: "على المرمى", home: 6, away: 4 },
  { label: "التمريرات", home: 387, away: 421 },
  { label: "الأخطاء", home: 11, away: 14 },
]

// --- Stats Menu ---
export function StatsMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [activeTab, setActiveTab] = useState<"stats" | "events">("stats")

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container 
            className={`z-50 overflow-hidden transition-colors ${
                isOpen 
                  ? 'bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl' 
                  : 'bg-transparent hover:bg-white/10'
              }`}
               menuRadius={24}
               buttonRadius={24}
               buttonSize={{ width: 44, height: 44 }}
               menuWidth={300}
               style={{ 
                 height: MENU_HEIGHTS.stats,
                 transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
               }}
            >
            <div className="flex flex-col">
              <Menu.Trigger>
                <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                    <IconChartBar className="w-5 h-5" />
                </div>
              </Menu.Trigger>
              
              {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Live Score Header */}
                  <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/30 via-black/50 to-blue-900/30" />

                    <div className="relative px-4 py-3">
                      <div className="flex items-center justify-between">
                        {/* Home Team */}
                        <div className="flex flex-col items-center gap-1">
                          <AlAhlyLogo className="w-10 h-10 drop-shadow-lg" />
                          <span className="text-white text-[10px] font-bold">{TEAM_COLORS.home.name}</span>
                        </div>

                        {/* Score */}
                        <div className="flex flex-col items-center">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl font-black text-white tabular-nums">3</span>
                            <span className="text-white/30 text-xl font-light">:</span>
                            <span className="text-3xl font-black text-white tabular-nums">3</span>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1 px-2 py-0.5 bg-red-600/20 rounded-full border border-red-500/30">
                            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                            <span className="text-red-400 text-[10px] font-bold">78:32</span>
                          </div>
                        </div>

                        {/* Away Team */}
                        <div className="flex flex-col items-center gap-1">
                          <AlHilalLogo className="w-10 h-10 drop-shadow-lg" />
                          <span className="text-white text-[10px] font-bold">{TEAM_COLORS.away.name}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex border-b border-white/10">
                    {[
                      { id: "stats", label: "الإحصائيات", icon: IconRadar },
                      { id: "events", label: "الأحداث", icon: IconBallFootball },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as "stats" | "events")}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold transition-all active:bg-white/5 ${
                          activeTab === tab.id
                            ? "text-white bg-white/5 border-b-2 border-white"
                            : "text-white/50"
                        }`}
                      >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Stats Content */}
                  <div className="px-4 py-3 space-y-3 max-h-[250px] overflow-y-auto hide-scrollbar">
                    {activeTab === "stats" ? (
                      MATCH_STATS.map((stat, index) => {
                        const total = stat.home + stat.away
                        const homePercent = (stat.home / total) * 100
                        const isPossession = stat.type === "possession"

                        return (
                          <div
                            key={stat.label}
                            className="space-y-1.5"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-white font-bold text-xs tabular-nums">
                                {stat.home}{isPossession ? "%" : ""}
                              </span>
                              <span className="text-white/60 text-[11px] font-medium">{stat.label}</span>
                              <span className="text-white font-bold text-xs tabular-nums">
                                {stat.away}{isPossession ? "%" : ""}
                              </span>
                            </div>
                            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${homePercent}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full rounded-full"
                                style={{ background: `linear-gradient(90deg, ${TEAM_COLORS.home.primary}, ${TEAM_COLORS.home.secondary})` }}
                              />
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${100 - homePercent}%` }}
                                transition={{ duration: 0.8 }}
                                className="h-full rounded-full"
                                style={{ background: `linear-gradient(90deg, ${TEAM_COLORS.away.secondary}, ${TEAM_COLORS.away.primary})` }}
                              />
                            </div>
                          </div>
                        )
                      })
                    ) : (
                      <div className="text-center text-white/40 py-8">
                        <IconBallFootball className="w-10 h-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">الأحداث ستظهر هنا</p>
                      </div>
                    )}
                  </div>
                </div>
              </Menu.Content>
              )}
            </div>
        </Menu.Container>
      </Menu.Root>
    </div>
  )
}

// Commentators data
const COMMENTATORS = [
  { id: 1, name: "فارس عوض", lang: "عربي", icon: IconMicrophone },
  { id: 2, name: "عبد الله الحربي", lang: "عربي", icon: IconMicrophone },
  { id: 3, name: "John Francis", lang: "EN", icon: IconMicrophone },
]

// --- Audio Menu ---


// --- Audio Menu ---
export function AudioMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [activeCommentator, setActiveCommentator] = useState(1)
  const [audioBalance, setAudioBalance] = useState(50) // 0 = Commentator, 100 = Stadium

  // When stadium volume is 100%, commentator is effectively disabled
  const isCommentatorDisabled = audioBalance >= 100

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container 
               className={`z-50 overflow-hidden transition-colors ${
                isOpen 
                  ? 'bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl' 
                  : 'bg-transparent hover:bg-white/10'
              }`}
               menuRadius={24}
               buttonRadius={24}
               buttonSize={{ width: 44, height: 44 }}
               menuWidth={300}
               style={{ 
                 marginBottom: isOpen ? '16px' : '0',
                 height: MENU_HEIGHTS.audio,
                 transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1), margin-bottom 0.3s ease"
               }}
            >
            <div className="flex flex-col">
              <Menu.Trigger>
                <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                    <IconVolume className="w-5 h-5" />
                </div>
              </Menu.Trigger>

              {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                    <div>
                      <h3 className="text-white font-bold text-lg">مزج الصوت</h3>
                      <p className="text-white/40 text-xs mt-1">تخصيص تجربة الصوت</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                      <IconVolume className="text-white/80" />
                    </div>
                  </div>

                  <div className="px-5 pt-5 pb-0 space-y-4">
                    
                    {/* Commentator Selection using Menu.SubMenu */}
                    <div>
                      <Menu.SubMenu id="commentators">
                          <Menu.SubMenuTrigger className="w-full">
                            {(isActive) => (
                                <div className="w-full flex items-center justify-between p-4 rounded-xl transition-all border border-white/5 bg-white/5 hover:bg-white/10 cursor-pointer">
                                  <div className="flex items-center gap-3">
                                     <IconMicrophone className="w-5 h-5 text-white/60" />
                                     <div className="flex flex-col items-start gap-1">
                                        <span className="text-xs font-bold text-white/60">المعلق الصوتي</span>
                                        <span className="text-sm font-bold text-white">{COMMENTATORS.find(c => c.id === activeCommentator)?.name}</span>
                                     </div>
                                  </div>
                                  <IconChevronLeft className={`w-5 h-5 text-white/40 transition-transform ${isActive ? '-rotate-90' : ''}`} />
                                </div>
                            )}
                          </Menu.SubMenuTrigger>
                          <Menu.SubMenuContent className="absolute inset-0 bg-[#1a1a1a] z-[200] flex flex-col rounded-xl overflow-hidden justify-center" dir="rtl">
                             <div className="p-2 space-y-1">
                                {COMMENTATORS.map(commentator => {
                                  const isSelected = activeCommentator === commentator.id
                                  return (
                                    <Menu.Item
                                      key={commentator.id}
                                      onSelect={() => setActiveCommentator(commentator.id)}
                                      closeOnSelect={false}
                                      className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-colors group cursor-pointer outline-none ${
                                        isSelected ? 'bg-white/10' : 'hover:bg-white/5 focus:bg-white/5'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-white/40 group-hover:text-white/60'}`}>
                                          {commentator.name}
                                        </span>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] border ${
                                          isSelected 
                                            ? 'bg-white text-black border-white' 
                                            : 'bg-transparent text-white/40 border-white/20 group-hover:border-white/40'
                                        }`}>
                                          {commentator.lang}
                                        </span>
                                      </div>
                                      {isSelected && <IconCheck className="w-5 h-5 text-white" />}
                                    </Menu.Item>
                                  )
                                })}
                             </div>
                          </Menu.SubMenuContent>
                      </Menu.SubMenu>
                    </div>

                    {/* Audio Balance Slider */}
                    <div className="space-y-3 pt-2 isolate">
                      <div className="flex items-center justify-between px-1">
                        <label className="text-white/60 text-xs font-bold">توازن الصوت</label>
                      </div>
                      
                      <div>
                        <AudioBalanceSlider 
                          value={audioBalance} 
                          onChange={setAudioBalance} 
                          isRTL={true}
                        />
                      </div>
                    </div>

                  </div>
                </div>
              </Menu.Content>
              )}
            </div>
            </Menu.Container>
      </Menu.Root>
    </div>
  )
}

// --- Fantasy Toast Component (Figma Node 28-29301) ---
export interface FantasyToastProps {
  title?: string
  playerName: string
  points?: number
  playerImage?: string
  type?: 'goal' | 'yellow-card' | 'red-card' | 'assist'
}

export function FantasyToastContent({ 
  title = "لاعبك سجّل هدفًــا!",
  playerName, 
  points = 50,
  playerImage = "https://github.com/shadcn.png", // Placeholder as requested
  type = 'goal'
}: FantasyToastProps) {
  
  // Determine variant config
  const config = {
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
  }[type] || {
    headerBg: "bg-[#191e1c]",
    accentColor: "bg-[#06ff76]",
    textColor: "text-[#191e1c]",
    defaultTitle: title
  }

  const displayTitle = title === "لاعبك سجّل هدفًــا!" && type !== 'goal' ? config.defaultTitle : title

  return (
    <div className="w-[340px] flex flex-col shadow-2xl overflow-hidden font-sans" dir="rtl">
      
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

// --- Show Fantasy Toast Function ---
export function showFantasyToast(
  props: FantasyToastProps & { id?: string } = { playerName: "كريم بنزيما", points: 50, type: 'goal' }
) {
  toast.custom(
    () => <FantasyToastContent {...props} />,
    {
      id: props.id, // Use explicit ID for de-duplication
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

// Shared viewing participants
const PARTICIPANTS = [
  { id: 1, name: "أحمد", avatar: "🧔", speaking: true, team: "home" },
  { id: 2, name: "محمد", avatar: "👨", speaking: false, team: "away" },
  { id: 3, name: "خالد", avatar: "🧑", speaking: false, team: "home" },
  { id: 4, name: "سعود", avatar: "👤", speaking: true, team: "away" },
]

// --- Shared Menu ---
export function SharedMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [showInvite, setShowInvite] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopyLink = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container 
               className={`z-50 overflow-hidden transition-colors ${
                isOpen 
                  ? 'bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl' 
                  : 'bg-transparent hover:bg-white/10'
              }`}
               menuRadius={24}
               buttonRadius={24}
               buttonSize={{ width: 44, height: 44 }}
               menuWidth={300}
               style={{ 
                 height: MENU_HEIGHTS.shared,
                 transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
               }}
            >
            <div className="flex flex-col">
              <Menu.Trigger>
                <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                    <IconShare className="w-5 h-5" />
                </div>
              </Menu.Trigger>

              {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div>
                          <h3 className="text-white font-bold text-base">Watch Party</h3>
                          <p className="text-white/50 text-xs">{PARTICIPANTS.length} مشاهدين</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/20 rounded-full border border-emerald-500/30">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-emerald-400 text-[10px] font-bold">LIVE</span>
                      </div>
                    </div>
                  </div>

                  {/* Participants */}
                  <div className="p-2 space-y-1 max-h-[200px] overflow-y-auto hide-scrollbar">
                    {PARTICIPANTS.map((p, index) => (
                      <div
                        key={p.id}
                        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                          p.speaking ? "bg-white/5" : ""
                        }`}
                      >
                        {/* Avatar */}
                        <div className="relative">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                            p.team === "home"
                              ? "bg-gradient-to-br from-emerald-500/30 to-emerald-600/30 border-2 border-emerald-500/30"
                              : "bg-gradient-to-br from-blue-500/30 to-blue-600/30 border-2 border-blue-500/30"
                          }`}>
                            {p.avatar}
                          </div>
                          {p.speaking && (
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ repeat: Infinity, duration: 1 }}
                              className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-black"
                            >
                              <IconMicrophone className="w-2 h-2 text-white" />
                            </motion.div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                          <p className="text-white text-sm font-bold">{p.name}</p>
                          {p.speaking && (
                            <p className="text-emerald-400 text-xs font-medium">يتحدث الآن...</p>
                          )}
                        </div>

                        {/* Audio visualizer */}
                        {p.speaking && (
                          <div className="flex items-end gap-0.5 h-4">
                            {[1, 2, 3, 4].map((bar) => (
                              <motion.div
                                key={bar}
                                animate={{ height: ["20%", "100%", "40%", "80%", "20%"] }}
                                transition={{ repeat: Infinity, duration: 0.6, delay: bar * 0.1 }}
                                className="w-1 bg-emerald-500 rounded-full"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Invite Section */}
                  <AnimatePresence>
                    {showInvite && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/10 overflow-hidden"
                      >
                        <div className="p-3">
                          <p className="text-white/50 text-xs text-center mb-3">شارك الرابط مع أصدقائك</p>
                          <div className="flex gap-2">
                            <button
                              onClick={handleCopyLink}
                              className="flex-1 flex items-center justify-center gap-2 py-3 bg-white/10 active:bg-white/20 rounded-xl transition-colors"
                            >
                              {copied ? (
                                <>
                                  <IconCheck className="w-4 h-4 text-emerald-400" />
                                  <span className="text-emerald-400 text-sm font-bold">تم النسخ!</span>
                                </>
                              ) : (
                                <>
                                  <IconLink className="w-4 h-4 text-white" />
                                  <span className="text-white text-sm font-bold">نسخ الرابط</span>
                                </>
                              )}
                            </button>
                            <button
                              className="w-10 h-10 bg-[#25D366] active:bg-[#22c55e] rounded-xl flex items-center justify-center transition-colors"
                            >
                              <IconBrandWhatsapp className="w-5 h-5 text-white" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Footer */}
                  <div className="p-3 border-t border-white/10 flex gap-2">
                    <button
                      onClick={() => setShowInvite(!showInvite)}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 ${
                        showInvite
                          ? "bg-white text-black"
                          : "bg-gradient-to-r from-violet-600 to-purple-600 text-white"
                      }`}
                    >
                      <IconUserPlus className="w-4 h-4" />
                      دعوة صديق
                    </button>
                    <button
                      className="w-10 h-10 bg-red-500/20 active:bg-red-500/30 text-red-400 rounded-xl flex items-center justify-center transition-colors active:scale-95"
                    >
                      <IconMicrophoneOff className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </Menu.Content>
              )}
            </div>
            </Menu.Container>
      </Menu.Root>
    </div>
  )
}

// --- Settings Menu ---
const QUALITY_OPTIONS = [
  { id: 'max', label: 'قصوى' },
  { id: 'high', label: 'عالية' },
  { id: 'medium', label: 'متوسطة' },
  { id: 'low', label: 'منخفضة' },
  { id: 'weak', label: 'ضعيفة' },
  { id: 'auto', label: 'تلقائـي' },
]

export function SettingsMenu({ isOpen, onOpenChange }: { isOpen: boolean; onOpenChange: (open: boolean) => void }) {
  const [selectedQuality, setSelectedQuality] = useState('weak')

  return (
    <div className="relative">
      <Menu.Root direction="bottom" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container 
              className={`z-50 overflow-hidden transition-colors ${
                isOpen 
                  ? 'bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl' 
                  : 'bg-transparent hover:bg-white/10'
              }`}
              menuRadius={24}
              buttonRadius={24}
              buttonSize={{ width: 44, height: 44 }}
              style={{ 
                height: MENU_HEIGHTS.settings,
                marginTop: isOpen ? '16px' : '0',
                transition: "height 0.3s cubic-bezier(0.16, 1, 0.3, 1), margin-top 0.3s ease"
              }}
            >
            <div className="flex flex-col">
              <Menu.Trigger>
                <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                    <IconSettings className="w-6 h-6" />
                </div>
              </Menu.Trigger>
              
              {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <h3 className="text-white font-bold text-base">الجودة</h3>
                      </div>
                    </div>
                  </div>

                  {/* Options List */}
                  <div className="p-2 space-y-1">
                    {QUALITY_OPTIONS.map((option) => {
                       const isSelected = selectedQuality === option.id
                       return (
                        <Menu.Item
                          key={option.id}
                          onSelect={() => setSelectedQuality(option.id)}
                          closeOnSelect={true}
                          className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-colors group cursor-pointer outline-none ${
                            isSelected ? 'bg-white/10' : 'hover:bg-white/5 focus:bg-white/5'
                          }`}
                        >
                          <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-white/40 group-hover:text-white/60'}`}>
                            {option.label}
                          </span>
                          {isSelected && <IconCheck className="w-5 h-5 text-white" />}
                        </Menu.Item>
                       )
                    })}
                  </div>
                </div>
              </Menu.Content>
              )}
            </div>
        </Menu.Container>
      </Menu.Root>
    </div>
  )
}

