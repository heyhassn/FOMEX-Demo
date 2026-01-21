"use client"

import { useState } from "react"
import { VideoPlayer } from "@/components/video-player"
import { LiveChat } from "@/components/live-chat"
import { IconMessageCircle } from "@tabler/icons-react"
import { motion, AnimatePresence } from "framer-motion"

export default function Page() {
  const [isChatOpen, setIsChatOpen] = useState(false)

  return (
    <main className="fixed inset-0 w-full h-full bg-black flex">
      {/* Video Section - shrinks when chat is open */}
      <motion.div 
        className="flex-1 h-full relative"
        animate={{ 
          marginRight: isChatOpen ? 0 : 0 
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <VideoPlayer src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" />
        
        {/* Chat Toggle Button - only visible when chat is closed */}
        <AnimatePresence>
          {!isChatOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsChatOpen(true)}
              className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-neutral-900/80 hover:bg-neutral-800 backdrop-blur-sm text-white px-4 py-2 rounded-lg transition-colors border border-neutral-700"
            >
              <IconMessageCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Chat</span>
              <div className="flex items-center gap-1 bg-red-600/30 px-2 py-0.5 rounded-full">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                <span className="text-xs text-red-400">12.4K</span>
              </div>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Chat Panel */}
      <LiveChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </main>
  )
}
