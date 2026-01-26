"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence, type PanInfo } from "framer-motion"
import { IconSend, IconMoodPlus, IconX, IconChevronDown } from "@tabler/icons-react"

// Shared utilities
import { getInitials, getAvatarColor } from "@/lib/avatar-utils"
import {
  REACTIONS,
  MAX_CHAT_MESSAGES,
  DEMO_MESSAGE_INTERVAL,
  INITIAL_MESSAGE_COUNT,
  POLL_SHOW_DELAY,
} from "@/lib/constants"

// Data imports
import { DEMO_MESSAGES } from "@/data/demo-messages"
import { DEMO_POLL, type Poll } from "@/data/poll-data"

// Types
import type { ChatMessage, LiveChatProps, FloatingEmoji } from "@/types"

interface BadgeStyle {
  bg: string
  text: string
  label: string
}

function getBadgeStyle(badge?: string): BadgeStyle {
  switch (badge) {
    case 'mod':
      return { bg: 'bg-[#06FF76]', text: 'text-black', label: 'MOD' }
    default:
      return { bg: '', text: '', label: '' }
  }
}



export function LiveChat({ isOpen, onClose }: LiveChatProps): JSX.Element {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [showReactions, setShowReactions] = useState(false)
  const [floatingEmojis, setFloatingEmojis] = useState<FloatingEmoji[]>([])
  const [currentPoll, setCurrentPoll] = useState<Poll | null>(null)
  const [isPollExpanded, setIsPollExpanded] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)
  const messageIndexRef = useRef(0)

  // Initialize demo poll
  useEffect(() => {
    const timer = setTimeout(() => {
        setCurrentPoll(DEMO_POLL)
    }, POLL_SHOW_DELAY)
    return () => clearTimeout(timer)
  }, [])

  // Poll Timer
  useEffect(() => {
    if (!currentPoll?.isActive || currentPoll.timeLeft <= 0) return
    const interval = setInterval(() => {
        setCurrentPoll(prev => {
            if (!prev) return null
            if (prev.timeLeft <= 1) return { ...prev, timeLeft: 0, isActive: false }
            return { ...prev, timeLeft: prev.timeLeft - 1 }
        })
    }, 1000)
    return () => clearInterval(interval)
  }, [currentPoll?.isActive])

  const handleVote = (optionId: string): void => {
    if (!currentPoll || currentPoll.userVotedOptionId) return
    
    setCurrentPoll(prev => {
        if (!prev) return null
        const updatedOptions = prev.options.map(opt => {
            if (opt.id === optionId) {
                return { ...opt, votes: opt.votes + 1}
            }
            return opt
        })
        
        // Recalculate percentages
        const totalVotes = updatedOptions.reduce((acc, curr) => acc + curr.votes, 0)
        const finalOptions = updatedOptions.map(opt => ({
            ...opt,
            percentage: Math.round((opt.votes / totalVotes) * 100)
        }))

        return {
            ...prev,
            options: finalOptions,
            userVotedOptionId: optionId
        }
    })
  }

  // Handle swipe to close
  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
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
      setMessages(prev => [...prev.slice(-MAX_CHAT_MESSAGES), newMessage])
      messageIndexRef.current++
    }

    // Initial batch
    for (let i = 0; i < INITIAL_MESSAGE_COUNT; i++) {
        addMessage()
    }

    const intervalTime = DEMO_MESSAGE_INTERVAL.min + Math.random() * (DEMO_MESSAGE_INTERVAL.max - DEMO_MESSAGE_INTERVAL.min)
    const interval = setInterval(addMessage, intervalTime)
    return () => clearInterval(interval)
  }, [isOpen])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = (): void => {
    if (!inputValue.trim()) return
    const newMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      username: "أنت",
      message: inputValue.trim(),
      timestamp: Date.now(),
      team: 'home',
    }
    setMessages(prev => [...prev.slice(-MAX_CHAT_MESSAGES), newMessage])
    setInputValue("")
  }

  const handleReaction = (emoji: string): void => {
    const id = `${Date.now()}-${Math.random()}`
    const x = 20 + Math.random() * 60
    setFloatingEmojis(prev => [...prev, { id, emoji, x }])
    setTimeout(() => {
      setFloatingEmojis(prev => prev.filter(e => e.id !== id))
    }, 2500)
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
          className="bg-black/80 backdrop-blur-md border-l border-white/5 flex flex-col overflow-hidden relative touch-none h-full w-full sm:max-w-[360px]"
          dir="rtl"
        >
          {/* Floating Emojis */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
            <AnimatePresence>
              {floatingEmojis.map(({ id, emoji, x }) => (
                <motion.div
                  key={id}
                  initial={{ bottom: 0, opacity: 1, scale: 1 }}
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

          {/* Header */}
          <div className="relative pt-4 pb-4 px-4 bg-black flex items-center justify-between shrink-0 border-b border-white/10">
             {/* Match Title */}
             <div className="flex items-center gap-2">
                <h2 className="text-white font-bold text-[16px] leading-[20px] tracking-wide">الأهلي ضد الهلال</h2>
             </div>

             {/* Close Button */}
             <button 
               onClick={onClose}
               className="w-8 h-8 flex items-center justify-center text-[#808080] hover:text-white transition-colors"
             >
                <IconX className="w-5 h-5" />
             </button>
          </div>

          {/* Poll Container (Accordion) */}
          <AnimatePresence mode="wait">
            {currentPoll && currentPoll.isActive && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 pb-2 bg-black shrink-0 relative z-10 border-b border-white/5"
                >
                    {!isPollExpanded ? (
                        // Collapsed Banner
                        <div 
                            onClick={() => setIsPollExpanded(true)}
                            className="bg-[#1E1E1E] rounded-xl p-3 flex items-center justify-between cursor-pointer border border-white/10 hover:bg-[#252525] transition-colors"
                        >
                            <div className="flex flex-col gap-1 items-start">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">تصويت جديد</span>
                                    <span className="text-[10px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded text-center min-w-[40px]">
                                        {Math.floor(currentPoll.timeLeft / 60)}:{String(currentPoll.timeLeft % 60).padStart(2, '0')}
                                    </span>
                                </div>
                                <p className="text-white text-sm font-bold line-clamp-1">{currentPoll.question}</p>
                            </div>
                            <IconChevronDown className="w-5 h-5 text-gray-400 transition-transform duration-300" /> 
                        </div>
                    ) : (
                        // Expanded Accordion Content
                        <div className="bg-[#1E1E1E] rounded-xl p-4 border border-white/10 flex flex-col gap-4">
                            {/* Poll Header */}
                            <div className="flex items-start justify-between">
                                 <div>
                                    <div className="flex items-center gap-4 mb-2">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">تصويت مباشر</span>
                                        <span className="text-[10px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded text-center">
                                            ينتهي {Math.floor(currentPoll.timeLeft / 60)}:{String(currentPoll.timeLeft % 60).padStart(2, '0')}
                                        </span>
                                    </div>
                                    <h2 className="text-sm font-bold text-white leading-tight">
                                        {currentPoll.question}
                                    </h2>
                                 </div>
                                 <button 
                                    onClick={() => setIsPollExpanded(false)}
                                    className="w-8 h-8 flex items-center justify-center rounded-full text-[#808080] hover:text-white shrink-0 transition-colors"
                                >
                                    <IconChevronDown className="w-5 h-5 rotate-180 transition-transform duration-300" />
                                </button>
                            </div>

                             {/* Options */}
                            <div className="flex flex-col gap-2">
                                {currentPoll.options.map((option) => {
                                    const isSelected = currentPoll.userVotedOptionId === option.id
                                    const showResults = !!currentPoll.userVotedOptionId

                                    return (
                                        <button
                                            key={option.id}
                                            onClick={() => handleVote(option.id)}
                                            disabled={showResults}
                                            className={`relative h-12 w-full rounded-lg overflow-hidden transition-all ${
                                                showResults ? 'bg-[#2A2A2A]' : 'bg-[#252525] hover:bg-[#303030] border border-white/5'
                                            }`}
                                        >
                                            {/* Progress Bar Background */}
                                            {showResults && (
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${option.percentage}%` }}
                                                    transition={{ duration: 0.5, ease: "easeOut" }}
                                                    className={`absolute inset-y-0 right-0 h-full opacity-20 ${
                                                        isSelected ? 'bg-white' : 'bg-gray-500'
                                                    }`}
                                                />
                                            )}

                                            <div className="absolute inset-0 flex items-center justify-between px-3">
                                                <span className={`font-semibold text-sm ${isSelected ? 'text-[#06FF76]' : 'text-white'}`}>
                                                    {option.text}
                                                </span>
                                                {showResults && (
                                                    <span className="font-bold text-sm text-[#E6E6E6]">
                                                        {option.percentage}%
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>


                        </div>
                    )}
                </motion.div>
            )}
          </AnimatePresence>



          {/* Messages Area */}
          <div
            ref={chatRef}
            className="flex-1 overflow-y-auto px-4 py-4 hide-scrollbar overscroll-contain bg-black"
          >
            <div className="flex flex-col justify-end min-h-full space-y-2">
              {messages.map((msg) => {
                const badge = getBadgeStyle(msg.badge)
                const avatarColor = getAvatarColor(msg.username)
                const initials = getInitials(msg.username)

                return (
                  <motion.div 
                    key={msg.id} 
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    className="flex gap-2 items-start group hover:bg-white/5 p-2 rounded-lg transition-colors"
                  >
                       {/* Avatar */}
                       <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 overflow-hidden border border-white/5 mt-0.5 ${!msg.avatar ? avatarColor.bg : 'bg-zinc-800'}`}>
                          {msg.avatar ? (
                              <img src={msg.avatar} alt={msg.username} className="w-full h-full object-cover" />
                          ) : (
                               <span className={`text-[13px] font-bold select-none ${avatarColor.text}`}>
                                  {initials}
                               </span>
                          )}
                      </div>

                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                           {/* Header */}
                          <div className="flex items-center gap-2">
                               <span className={`text-[13px] font-bold truncate ${
                                 msg.username === "أنت" ? "text-amber-400" : "text-white"
                               }`}>
                                 {msg.username}
                               </span>
                               
                               {msg.badge && (
                                 <span className={`px-1.5 py-[1px] rounded-[3px] text-[9px] font-black tracking-wide ${badge.bg} ${badge.text}`}>
                                   {badge.label}
                                 </span>
                               )}


                          </div>
                          
                          {/* Message */}
                          <p className="text-[#E0E0E0] text-[14px] leading-snug font-medium text-right w-full break-words">
                              {msg.message}
                          </p>
                      </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-black shrink-0 relative">
             {/* Reactions Drawer */}
            <AnimatePresence>
                {showReactions && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute bottom-full left-0 right-0 px-4 pb-2 z-10"
                    >
                        <div className="flex items-center justify-between bg-[#1E1E1E] border border-white/10 rounded-2xl p-2 shadow-xl backdrop-blur-md">
                            {REACTIONS.map((emoji) => (
                                <button
                                    key={emoji}
                                    onClick={() => handleReaction(emoji)}
                                    className="p-2 text-2xl hover:scale-125 transition-transform active:scale-95"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

             <div className="flex items-center gap-2 bg-[#ffffff1f] rounded-[16px] pr-2 pl-2 h-[48px] border border-white/5">
                
                {/* Input Field */}
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="أكتب تعليق..."
                  className="flex-1 bg-transparent text-white text-[14px] placeholder:text-[#4D4D4D] focus:outline-none h-full px-2 text-right"
                />

                <div className="flex items-center gap-1 shrink-0">
                     {/* Smiley Button */}
                    <button 
                      onClick={() => setShowReactions(!showReactions)}
                      className="w-8 h-8 flex items-center justify-center text-[#808080] hover:text-white transition-colors"
                    >
                        <IconMoodPlus className="w-5 h-5" />
                    </button>

                    {/* Send Button */}
                    <button
                       onClick={handleSendMessage}
                       disabled={!inputValue.trim()}
                       className="w-8 h-8 flex items-center justify-center text-[#808080] hover:text-white disabled:opacity-30 transition-colors"
                    >
                        <IconSend className="w-5 h-5 -rotate-90" /> 
                    </button>
                </div>

             </div>


          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
