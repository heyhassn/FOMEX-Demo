"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { IconX, IconSend, IconMoodPlus } from "@tabler/icons-react"

interface ChatMessage {
  id: string
  username: string
  message: string
  timestamp: number
  badge?: 'vip' | 'moderator' | 'subscriber'
  reaction?: string
}

interface LiveChatProps {
  isOpen: boolean
  onClose: () => void
}

// Demo soccer-related chat messages in Saudi Arabic dialect
const DEMO_MESSAGES: Omit<ChatMessage, 'id' | 'timestamp'>[] = [
  { username: "محمد_الهلالي", message: "ياااااا هلا بالهدف! 🔥🔥🔥", badge: 'subscriber' },
  { username: "عبدالله_النصراوي", message: "والله ضربة خيالية من رونالدو!", badge: 'vip' },
  { username: "فهد_الاتحادي", message: "المباراة جنونية يا جماعة", reaction: "⚽" },
  { username: "سعود_الكرة", message: "كان لازم تكون ضربة جزاء!", badge: 'moderator' },
  { username: "خالد_الملعب", message: "هالاند اليوم نار والله" },
  { username: "أحمد_الحكم", message: "التدخل ذا كان قاسي 😬" },
  { username: "ماجد_البريميرليق", message: "يلا يا الفريق الأول هجوووم", badge: 'subscriber' },
  { username: "طارق_التكتيك", message: "التشكيلة الدفاعية حلوة", reaction: "👏" },
  { username: "نواف_الجمهور", message: "الجماهير مجنونة اليوم!", },
  { username: "راشد_المعلق", message: "يا سلام على الإنقاذ من الحارس!", badge: 'vip' },
  { username: "عمر_الأبطال", message: "ميسي بيسوي سحر الحين", reaction: "✨" },
  { username: "بندر_الكورة", message: "الفار ياخذ وقت طويل...", },
  { username: "سلطان_المباراة", message: "2-1 في الدقيقة 82 🔥", badge: 'subscriber' },
  { username: "يوسف_الأهداف", message: "التمريرة كانت مثالية", },
  { username: "وليد_الدفاع", message: "راموس يستاهل الطرد", reaction: "🟥" },
  { username: "زياد_التسلل", message: "كان قريب! كاد يصير 3-1", },
  { username: "مشعل_الدوري", message: "أفضل مباراة بالموسم!", badge: 'vip' },
  { username: "تركي_الجزاء", message: "أعصاب حديد من نقطة الجزاء", reaction: "💪" },
  { username: "عادل_الكورنر", message: "كورنر جاية...", },
  { username: "ناصر_الجناح", message: "فينيسيوس يمزقهم تمزيق", },
  { username: "حسن_الوسط", message: "اللي يسيطر على الوسط يسيطر على المباراة", badge: 'moderator' },
  { username: "علي_الهاتريك", message: "هدف واحد بس زيادة!", reaction: "🙏" },
  { username: "جاسم_الوقت", message: "5 دقايق وقت بدل ضايع جاية", },
  { username: "إبراهيم_الذهبية", message: "هالاند للكرة الذهبية", badge: 'subscriber' },
]

const REACTIONS = ["⚽", "🔥", "👏", "😱", "❤️", "🎉"]

function getBadgeStyle(badge?: string): string {
  switch (badge) {
    case 'vip':
      return 'bg-amber-500 text-black'
    case 'moderator':
      return 'bg-green-500 text-white'
    case 'subscriber':
      return 'bg-purple-500 text-white'
    default:
      return ''
  }
}

function getBadgeLabel(badge?: string): string {
  switch (badge) {
    case 'vip':
      return 'VIP'
    case 'moderator':
      return 'MOD'
    case 'subscriber':
      return 'SUB'
    default:
      return ''
  }
}

export function LiveChat({ isOpen, onClose }: LiveChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [showReactions, setShowReactions] = useState(false)
  const [floatingReactions, setFloatingReactions] = useState<{ id: string; emoji: string; x: number }[]>([])
  const [blastEmojis, setBlastEmojis] = useState<{ id: string; emoji: string; x: number }[]>([])
  const chatRef = useRef<HTMLDivElement>(null)
  const messageIndexRef = useRef(0)

  // Add new messages periodically to simulate live chat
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

    // Add initial messages
    for (let i = 0; i < 8; i++) {
      setTimeout(() => addMessage(), i * 100)
    }

    // Add new messages every 1-3 seconds
    const interval = setInterval(() => {
      addMessage()
    }, 1500 + Math.random() * 1500)

    return () => clearInterval(interval)
  }, [isOpen])

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  // Add floating reactions periodically
  useEffect(() => {
    if (!isOpen) return

    const interval = setInterval(() => {
      if (Math.random() > 0.5) {
        const emoji = REACTIONS[Math.floor(Math.random() * REACTIONS.length)]
        const id = `${Date.now()}-${Math.random()}`
        const x = 10 + Math.random() * 80
        setFloatingReactions(prev => [...prev, { id, emoji, x }])
        setTimeout(() => {
          setFloatingReactions(prev => prev.filter(r => r.id !== id))
        }, 3000)
      }
    }, 800)

    return () => clearInterval(interval)
  }, [isOpen])

  const handleSendMessage = () => {
    if (!inputValue.trim()) return
    const newMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      username: "أنت",
      message: inputValue.trim(),
      timestamp: Date.now(),
      badge: 'subscriber'
    }
    setMessages(prev => [...prev.slice(-50), newMessage])
    setInputValue("")
  }

  const handleReaction = (emoji: string) => {
    // Trigger single emoji blast from bottom to top (anti-gravity)
    const id = `blast-${Date.now()}-${Math.random()}`
    const x = 20 + Math.random() * 60 // Random horizontal position
    setBlastEmojis(prev => [...prev, { id, emoji, x }])
    setTimeout(() => {
      setBlastEmojis(prev => prev.filter(r => r.id !== id))
    }, 2000)
    
    // Also add to floating reactions for visual feedback in chat
    const floatId = `${Date.now()}-${Math.random()}`
    const floatX = 10 + Math.random() * 80
    setFloatingReactions(prev => [...prev, { id: floatId, emoji, x: floatX }])
    setTimeout(() => {
      setFloatingReactions(prev => prev.filter(r => r.id !== floatId))
    }, 3000)
    setShowReactions(false)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 360, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="h-full bg-neutral-900 border-l border-neutral-800 flex flex-col overflow-hidden relative"
        >
          {/* Blast Emojis - Full screen from bottom to top */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
            <AnimatePresence>
              {blastEmojis.map(({ id, emoji, x }) => (
                <motion.div
                  key={id}
                  initial={{ bottom: 0, opacity: 1, scale: 1 }}
                  animate={{ bottom: "100vh", opacity: 0, scale: 2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, ease: "easeOut" }}
                  className="absolute text-6xl"
                  style={{ left: `${x}%` }}
                >
                  {emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Floating Reactions */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
            <AnimatePresence>
              {floatingReactions.map(({ id, emoji, x }) => (
                <motion.div
                  key={id}
                  initial={{ bottom: 80, opacity: 1, scale: 1 }}
                  animate={{ bottom: "100%", opacity: 0, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 3, ease: "easeOut" }}
                  className="absolute text-2xl"
                  style={{ left: `${x}%` }}
                >
                  {emoji}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800 bg-neutral-900/95 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <h2 className="text-white font-semibold" dir="rtl">دردشة مباشرة</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
              aria-label="Close chat"
            >
              <IconX className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={chatRef}
            className="flex-1 overflow-y-auto px-4 py-3 space-y-2 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start gap-2 group"
                  dir="rtl"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {msg.badge && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getBadgeStyle(msg.badge)}`}>
                          {getBadgeLabel(msg.badge)}
                        </span>
                      )}
                      <span className={`text-sm font-semibold ${
                        msg.username === "أنت" ? "text-amber-400" : "text-blue-400"
                      }`}>
                        {msg.username}
                      </span>
                      {msg.reaction && (
                        <span className="text-sm">{msg.reaction}</span>
                      )}
                    </div>
                    <p className="text-neutral-200 text-sm break-words" dir="rtl">{msg.message}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Reactions Bar */}
          <AnimatePresence>
            {showReactions && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="px-4 py-2 border-t border-neutral-800 bg-neutral-850"
              >
                <div className="flex items-center justify-center gap-2">
                  {REACTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => handleReaction(emoji)}
                      className="text-2xl hover:scale-125 transition-transform p-1"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Input */}
          <div className="px-4 py-3 border-t border-neutral-800 bg-neutral-900">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReactions(!showReactions)}
                className={`p-2 rounded-lg transition-colors ${
                  showReactions 
                    ? 'bg-neutral-700 text-white' 
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
                }`}
                aria-label="Show reactions"
              >
                <IconMoodPlus className="w-5 h-5" />
              </button>
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="أرسل رسالة..."
                  className="w-full bg-neutral-800 text-white text-sm rounded-lg px-4 py-2.5 pr-10 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  dir="rtl"
                />
              </div>
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={!inputValue.trim()}
                className="p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                aria-label="Send message"
              >
                <IconSend className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
