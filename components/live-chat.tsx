"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, PanInfo } from "framer-motion"
import { IconX, IconSend, IconMoodPlus, IconMessage, IconChevronLeft } from "@tabler/icons-react"

interface ChatMessage {
  id: string
  username: string
  message: string
  timestamp: number
  badge?: 'vip' | 'mod' | 'sub'
  team?: 'home' | 'away'
}

interface LiveChatProps {
  isOpen: boolean
  onClose: () => void
}

// Demo soccer-related chat messages
const DEMO_MESSAGES: Omit<ChatMessage, 'id' | 'timestamp'>[] = [
  { username: "محمد_الهلالي", message: "ياااااا هدف! الهلال نار 🔥🔥", badge: 'sub', team: 'away' },
  { username: "عبدالله", message: "ضربة خيالية والله!", badge: 'vip', team: 'home' },
  { username: "فهد_الاتحادي", message: "المباراة جنونية يا جماعة", team: 'home' },
  { username: "سعود_الكرة", message: "كان لازم تكون ضربة جزاء!", badge: 'mod' },
  { username: "خالد", message: "هالاند اليوم مختلف 💪", team: 'away' },
  { username: "أحمد_الحكم", message: "التدخل ذا كان قاسي 😬", team: 'home' },
  { username: "ماجد", message: "يلا يا الأهلي هجوووم!", badge: 'sub', team: 'home' },
  { username: "طارق", message: "التشكيلة الدفاعية حلوة", team: 'away' },
  { username: "نواف_الجمهور", message: "الجماهير مجنونة اليوم! 🏟️", team: 'home' },
  { username: "راشد", message: "يا سلام على الإنقاذ!", badge: 'vip', team: 'away' },
  { username: "عمر", message: "ميسي بيسوي سحر الحين ✨", team: 'home' },
  { username: "بندر", message: "الفار ياخذ وقت طويل...", team: 'away' },
  { username: "سلطان", message: "3-3 مباراة تاريخية! 🔥", badge: 'sub', team: 'home' },
  { username: "يوسف", message: "التمريرة كانت مثالية", team: 'away' },
  { username: "وليد", message: "بطاقة صفراء مستحقة", team: 'home' },
  { username: "مشعل", message: "أفضل مباراة بالموسم!", badge: 'vip', team: 'away' },
  { username: "تركي", message: "أعصاب حديد من نقطة الجزاء 💪", team: 'home' },
  { username: "ناصر", message: "فينيسيوس يمزقهم!", team: 'away' },
]

const REACTIONS = ["⚽", "🔥", "👏", "😱", "❤️", "🎉"]

function getBadgeStyle(badge?: string): { bg: string; text: string; label: string } {
  switch (badge) {
    case 'vip':
      return { bg: 'bg-gradient-to-r from-amber-500 to-yellow-500', text: 'text-black', label: 'VIP' }
    case 'mod':
      return { bg: 'bg-gradient-to-r from-emerald-500 to-green-500', text: 'text-white', label: 'MOD' }
    case 'sub':
      return { bg: 'bg-gradient-to-r from-purple-500 to-violet-500', text: 'text-white', label: 'SUB' }
    default:
      return { bg: '', text: '', label: '' }
  }
}

function getTeamColor(team?: string): string {
  switch (team) {
    case 'home': return 'text-emerald-400'
    case 'away': return 'text-blue-400'
    default: return 'text-white/70'
  }
}

export function LiveChat({ isOpen, onClose }: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [showReactions, setShowReactions] = useState(false)
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: string; emoji: string; x: number }[]>([])
  const chatRef = useRef<HTMLDivElement>(null)
  const messageIndexRef = useRef(0)

  // Handle swipe to close
  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x > 100) {
      onClose()
    }
  }

  useEffect(() => {
    if (!isOpen) return

    const addMessage = () => {
      const demoMessage = DEMO_MESSAGES[messageIndexRef.current % DEMO_MESSAGES.length]
      const newMessage: ChatMessage = {
        ...demoMessage,
        id: `${Date.now()}-${Math.random()}`,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev.slice(-50), newMessage])
      messageIndexRef.current++
    }

    for (let i = 0; i < 8; i++) {
      setTimeout(() => addMessage(), i * 100)
    }

    const interval = setInterval(addMessage, 1200 + Math.random() * 1000)
    return () => clearInterval(interval)
  }, [isOpen])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  // Random floating emojis
  useEffect(() => {
    if (!isOpen) return

    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        const emoji = REACTIONS[Math.floor(Math.random() * REACTIONS.length)]
        const id = `${Date.now()}-${Math.random()}`
        const x = 10 + Math.random() * 80
        setFloatingEmojis(prev => [...prev, { id, emoji, x }])
        setTimeout(() => {
          setFloatingEmojis(prev => prev.filter(e => e.id !== id))
        }, 2500)
      }
    }, 600)

    return () => clearInterval(interval)
  }, [isOpen])

  const handleSendMessage = () => {
    if (!inputValue.trim()) return
    const newMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      username: "أنت",
      message: inputValue.trim(),
      timestamp: Date.now(),
      badge: 'sub',
      team: 'home'
    }
    setMessages(prev => [...prev.slice(-50), newMessage])
    setInputValue("")
  }

  const handleReaction = (emoji: string) => {
    // Add floating emoji
    const id = `${Date.now()}-${Math.random()}`
    const x = 20 + Math.random() * 60
    setFloatingEmojis(prev => [...prev, { id, emoji, x }])
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => e.id !== id))
    }, 2500)
    setShowReactions(false)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={{ left: 0, right: 0.3 }}
          onDragEnd={handleDragEnd}
          onClick={(e) => e.stopPropagation()}
          className="h-full w-full max-w-[400px] bg-black/95 backdrop-blur-xl border-l border-white/10 flex flex-col overflow-hidden relative touch-none"
        >
          {/* Floating Emojis */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
            <AnimatePresence>
              {floatingEmojis.map(({ id, emoji, x }) => (
                <motion.div
                  key={id}
                  initial={{ bottom: 100, opacity: 1, scale: 1 }}
                  animate={{ bottom: "100%", opacity: 0, scale: 2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2.5, ease: "easeOut" }}
                  className="absolute text-4xl"
                  style={{ left: `${x}%` }}
                >
                  {emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Header - Touch optimized */}
          <div className="relative px-4 py-4 border-b border-white/10">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-transparent to-red-600/20" />

            <div className="relative flex items-center justify-between">
              {/* Close button - Large touch target */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
                className="w-12 h-12 flex items-center justify-center text-white/60 active:text-white active:bg-white/10 rounded-xl transition-all"
              >
                <IconChevronLeft className="w-7 h-7" />
              </motion.button>

              <div className="flex items-center gap-3" dir="rtl">
                <div className="flex items-center gap-2">
                  <IconMessage className="w-6 h-6 text-white" />
                  <h2 className="text-white font-bold text-base">دردشة مباشرة</h2>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/30 rounded-full border border-red-500/30">
                  <motion.span
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-2.5 h-2.5 bg-red-500 rounded-full"
                  />
                  <span className="text-red-400 text-sm font-bold">{messages.length}+</span>
                </div>
              </div>
            </div>
          </div>

          {/* Messages - Scroll optimized for touch */}
          <div
            ref={chatRef}
            className="flex-1 overflow-y-auto px-3 py-3 space-y-1 hide-scrollbar overscroll-contain"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const badge = getBadgeStyle(msg.badge)
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    className="group py-3 px-4 rounded-xl active:bg-white/5 transition-colors"
                    dir="rtl"
                  >
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      {/* Badge */}
                      {msg.badge && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${badge.bg} ${badge.text}`}>
                          {badge.label}
                        </span>
                      )}
                      {/* Username with team color */}
                      <span className={`text-base font-bold ${
                        msg.username === "أنت" ? "text-amber-400" : getTeamColor(msg.team)
                      }`}>
                        {msg.username}
                      </span>
                    </div>
                    <p className="text-white/80 text-base leading-relaxed">{msg.message}</p>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* Reactions Bar - Touch optimized */}
          <AnimatePresence>
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-white/10 bg-white/5 overflow-hidden"
              >
                <div className="flex items-center justify-around px-4 py-4">
                  {REACTIONS.map((emoji, index) => (
                    <motion.button
                      key={emoji}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.03 }}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleReaction(emoji)
                      }}
                      className="text-3xl w-14 h-14 flex items-center justify-center rounded-xl active:bg-white/10 active:scale-110 transition-all"
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input - Touch optimized with larger targets */}
          <div className="px-4 py-4 border-t border-white/10 bg-black/50 pb-safe">
            <div className="flex items-center gap-3">
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setShowReactions(!showReactions)
                }}
                className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                  showReactions
                    ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white'
                    : 'bg-white/10 text-white/60 active:text-white active:bg-white/15'
                }`}
              >
                <IconMoodPlus className="w-7 h-7" />
              </motion.button>

              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="أرسل رسالة..."
                  className="w-full bg-white/10 text-white text-base rounded-xl px-5 py-4 placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/20 focus:bg-white/15 transition-all"
                  dir="rtl"
                  style={{ fontSize: '16px' }} // Prevent iOS zoom
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleSendMessage()
                }}
                disabled={!inputValue.trim()}
                className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 active:from-emerald-400 active:to-green-500 disabled:from-white/10 disabled:to-white/10 disabled:text-white/30 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-emerald-500/20 disabled:shadow-none"
              >
                <IconSend className="w-7 h-7" />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
