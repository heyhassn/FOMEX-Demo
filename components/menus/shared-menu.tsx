"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  IconUsers,
  IconMicrophone,
  IconMicrophoneOff,
  IconUserPlus,
  IconX,
} from "@tabler/icons-react"
import { Menu } from "bloom-menu"

import { getInitials, getAvatarColor } from "@/lib/avatar-utils"
import { MENU_HEIGHTS } from "@/lib/constants"
import { PARTICIPANTS, SHARE_OPTIONS, DEMO_SHARE_LINK } from "@/data/participants"
import type { MenuProps } from "@/types"

// --- Invite Modal ---
function InviteModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }): JSX.Element | null {
  const [copied, setCopied] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(DEMO_SHARE_LINK)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.warn('Failed to copy to clipboard:', error)
    }
  }

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-[200]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[201] w-[90%] max-w-[340px]"
          >
            <div className="bg-[#1a1a1a] rounded-2xl overflow-hidden border border-white/10" dir="rtl">
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <h2 className="text-base font-bold text-white">مشاركة</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-full transition-colors"
                >
                  <IconX className="w-5 h-5 text-[#999999]" />
                </button>
              </div>

              {/* Share Options */}
              <div className="px-5 py-5">
                <div className="flex justify-center gap-5">
                  {SHARE_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      className="flex flex-col items-center gap-2 group"
                    >
                      <div className={`w-12 h-12 rounded-full ${option.color} flex items-center justify-center transition-transform group-active:scale-95 shadow-lg`}>
                        <option.icon className={`w-5 h-5 ${option.iconColor}`} />
                      </div>
                      <span className="text-[11px] text-[#999999] font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Link Copy Section */}
              <div className="px-4 pb-4">
                <div className="flex items-center gap-2 p-1.5 bg-white/5 rounded-xl border border-white/10">
                  <input
                    type="text"
                    value={DEMO_SHARE_LINK}
                    readOnly
                    className="flex-1 bg-transparent text-xs text-[#808080] px-2 outline-none text-left"
                    dir="ltr"
                  />
                  <button
                    onClick={handleCopy}
                    className={`px-4 py-2 rounded-lg font-bold text-xs transition-all active:scale-95 ${
                      copied
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-black"
                    }`}
                  >
                    {copied ? "تم!" : "نسخ"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}

// --- Shared Menu ---
export function SharedMenu({ isOpen, onOpenChange }: MenuProps): JSX.Element {
  const [isMuted, setIsMuted] = useState(false)
  const [showInviteModal, setShowInviteModal] = useState(false)

  // Close modal when menu closes
  useEffect(() => {
    if (!isOpen) {
      setShowInviteModal(false)
    }
  }, [isOpen])

  // State for simulated speaking of others
  const [simulatedSpeaking, setSimulatedSpeaking] = useState<Record<number, boolean>>({})

  // Speaking simulation effect
  useEffect(() => {
    if (!isOpen) return

    const interval = setInterval(() => {
      setSimulatedSpeaking(prev => {
        const next = { ...prev }
        PARTICIPANTS.forEach(p => {
          if (!p.isMe) {
            // 20% chance to toggle speaking state
            if (Math.random() > 0.8) {
              next[p.id] = !next[p.id]
            }
            // 60% chance to stop speaking if they were speaking
            else if (next[p.id] && Math.random() > 0.4) {
              next[p.id] = false
            }
          }
        })
        return next
      })
    }, 2500)

    return () => clearInterval(interval)
  }, [isOpen])

  // Fixed order to prevent layout shifts
  const sortedParticipants = PARTICIPANTS

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="end" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container
          className={`z-[100] overflow-hidden transition-colors ${
            isOpen
              ? 'bg-[#1a1a1a] border border-white/10'
              : 'bg-transparent'
          }`}
          menuRadius={24}
          buttonRadius={24}
          buttonSize={{ width: 44, height: 44 }}
          menuWidth={280}
          style={{
            maxWidth: 'calc(100vw - 32px)',
            marginBottom: isOpen ? '16px' : '0',
            transition: "margin-bottom 0.3s ease"
          }}
        >
          <div className="flex flex-col" style={{ height: isOpen ? MENU_HEIGHTS.shared : MENU_HEIGHTS.collapsed }}>
            <Menu.Trigger>
              <div className={`flex items-center justify-center w-11 h-11 text-white cursor-pointer transition-opacity duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : ''}`}>
                <IconUsers className="w-5 h-5" />
              </div>
            </Menu.Trigger>

            {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header with invite button */}
                  <div className="px-5 py-4 border-b border-white/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-medium text-base">المشاهدة الجماعية</h3>
                        <span className="text-[#666666] font-medium text-base font-sans">• {PARTICIPANTS.length}</span>
                      </div>
                      <button
                        onClick={() => setShowInviteModal(true)}
                        className="w-8 h-8 flex items-center justify-center rounded-full transition-all active:scale-95 bg-[rgba(128,128,128,0.1)] text-[#B3B3B3]"
                        aria-label="دعوة أصدقاء"
                      >
                        <IconUserPlus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Participants List */}
                  <div className="px-5 pt-5 pb-0 hide-scrollbar overflow-y-auto" style={{ maxHeight: 250 }}>
                    <div className="flex flex-col justify-end min-h-[200px] space-y-2">
                      {sortedParticipants.map((p) => {
                        const avatarColor = getAvatarColor(p.name)
                        const initials = getInitials(p.name)
                        const isActuallySpeaking = p.isMe ? !isMuted : simulatedSpeaking[p.id]

                        return (
                          <div
                            key={p.id}
                            className="flex items-center gap-3 p-1.5 rounded-md transition-all"
                          >
                            {/* Avatar with speaking ring */}
                            <div className="relative shrink-0">
                              {isActuallySpeaking && (
                                <motion.div
                                  animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
                                  transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                  className="absolute -inset-1 rounded-full bg-emerald-500/30"
                                />
                              )}
                              <div className={`relative w-10 h-10 rounded-full flex items-center justify-center overflow-hidden transition-all ${
                                isActuallySpeaking ? 'ring-2 ring-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : ''
                              } ${!p.avatar ? avatarColor.bg : 'bg-zinc-800'}`}>
                                {p.avatar ? (
                                  <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className={`text-[13px] font-bold select-none ${avatarColor.text}`}>
                                    {initials}
                                  </span>
                                )}
                              </div>
                              {isActuallySpeaking && (
                                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center ring-2 ring-[#1a1a1a]">
                                  <IconMicrophone className="w-2.5 h-2.5 text-white" />
                                </div>
                              )}
                            </div>

                            {/* Name and status */}
                            <div className="flex-1 min-w-0 flex flex-col justify-center h-10">
                              <p className="text-white text-sm font-bold truncate leading-tight">{p.name}</p>
                              <div className="h-4 overflow-hidden">
                                {isActuallySpeaking && (
                                  <p className="text-emerald-400 text-[11px] font-bold">يتحدث الآن</p>
                                )}
                              </div>
                            </div>

                            {/* Audio visualizer for speaking */}
                            {isActuallySpeaking && !p.isMe && (
                              <div className="flex items-center gap-[3px] h-5 px-2">
                                {[1, 2, 3, 4].map((bar) => (
                                  <motion.div
                                    key={bar}
                                    animate={{ height: ["30%", "100%", "50%", "90%", "30%"] }}
                                    transition={{ repeat: Infinity, duration: 0.7, delay: bar * 0.08, ease: "easeInOut" }}
                                    className="w-[3px] bg-emerald-400 rounded-full"
                                    style={{ minHeight: 4 }}
                                  />
                                ))}
                              </div>
                            )}

                            {/* Mic actions for current user */}
                            {p.isMe && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setIsMuted(!isMuted)
                                }}
                                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all active:scale-95 bg-transparent ${
                                  isMuted
                                    ? "text-red-400"
                                    : "text-white"
                                }`}
                              >
                                {isMuted ? (
                                  <IconMicrophoneOff className="w-5 h-5" />
                                ) : (
                                  <IconMicrophone className="w-5 h-5" />
                                )}
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </Menu.Content>
            )}
          </div>
        </Menu.Container>
      </Menu.Root>

      {/* Invite Modal */}
      <InviteModal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} />
    </div>
  )
}
