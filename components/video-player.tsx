"use client"

import React from "react"
import { useRef, useEffect, useState, useCallback } from "react"
import { CustomPlayIcon } from "./custom-play-icon"
import { motion, AnimatePresence } from "framer-motion"
import { useDrag } from "@use-gesture/react"
import { 
  IconPlayerPlay, 
  IconPlayerPause, 
  IconMaximize, 
  IconMinimize, 
  IconBallFootball, 
  IconRectangleVertical, 
  IconStar, 
  IconArrowsExchange, 
  IconDeviceTv,
  IconMessageCircle,
  IconChartBar,
  IconX,
  IconCast,
  IconPictureInPicture,
  IconVideo,
  IconVolume,
  IconShare,
  IconSettings
} from "@tabler/icons-react"
import { LiveChat } from "./live-chat"
import { CameraMenu, StatsMenu, AudioMenu, SharedMenu, SettingsMenu, FantasyToastContent, type FantasyToastProps } from "./video-overlays"

import { AlAhlyLogo } from "./alahly"
import { AlHilalLogo } from "./alhilal"

interface VideoPlayerProps {
  src: string
}

// Match event types for soccer
type EventType = 'goal' | 'yellow-card' | 'red-card' | 'missed-chance' | 'substitution' | 'var'

interface MatchEvent {
  id: string
  type: EventType
  timestamp: number // seconds from start of video
  minute: string // match minute display
  team: 'home' | 'away'
  playerName: string
  playerNumber: number
  description: string
}

// Demo match events (Synced with User Transcript - Al-Ahli vs Al-Hilal 3-3)
const MATCH_EVENTS: MatchEvent[] = [
  // 02:49 - Goal 1 (Hilal) - Transcript says "Hernandez" (Theo Hernandez?). User confirmed no Mitrovic.
  { id: '1', type: 'goal', timestamp: 169, minute: "13'", team: 'away', playerName: 'ثيو هيرنانديز', playerNumber: 19, description: 'هدف هلالي أول' },
  
  // 06:07 - Goal 2 (Hilal) - Malcom
  { id: '2', type: 'goal', timestamp: 367, minute: "29'", team: 'away', playerName: 'مالكوم', playerNumber: 77, description: 'الهدف الثاني' },
  
  // 09:35 - Goal 3 (Hilal) - Malcom (Transcript: "السالت")
  { id: '3', type: 'goal', timestamp: 575, minute: "40'", team: 'away', playerName: 'مالكوم', playerNumber: 77, description: 'صاروخية - الهدف الثالث' },

  // Artificial Yellow Card for Demo (Ahli) - Need one for testing "Yellow Card" toast
  // Inserting at a quiet moment ~12:00 (720s) or similar. Let's put it before the comeback.
  { id: '4', type: 'yellow-card', timestamp: 750, minute: "65'", team: 'home', playerName: 'إيبانيز', playerNumber: 3, description: 'بطاقة صفراء' },

  // 15:12 - Goal 1 (Ahli) - Firas Al-Buraikan
  { id: '5', type: 'goal', timestamp: 912, minute: "75'", team: 'home', playerName: 'فراس البريكان', playerNumber: 20, description: 'هدف تقليص الفارق' },

  // 16:57 - Goal 2 (Ahli) - Ivan Toney (Transcript: "توني")
  { id: '6', type: 'goal', timestamp: 1017, minute: "88'", team: 'home', playerName: 'إيفان توني', playerNumber: 17, description: 'رأسية الثاني' },

  // 17:33 - Goal 3 (Ahli) - Demiral (Transcript: "ديميرال")
  // 1053s
  { id: '7', type: 'goal', timestamp: 1053, minute: "90+5'", team: 'home', playerName: 'ميريح ديميرال', playerNumber: 28, description: 'الريمونتادا - التعادل' },
]

function EventIcon({ type, className, filled = false }: { type: EventType; className?: string; filled?: boolean }) {
  switch (type) {
    case 'goal':
      return <IconBallFootball className={className} />
    case 'yellow-card':
      return <IconRectangleVertical className={className} style={{ color: '#FACC15', fill: filled ? '#FACC15' : 'none' }} />
    case 'red-card':
      return <IconRectangleVertical className={className} style={{ color: '#EF4444', fill: filled ? '#EF4444' : 'none' }} />
    case 'missed-chance':
      return <IconStar className={className} style={{ fill: filled ? 'currentColor' : 'none' }} />
    case 'substitution':
      return <IconArrowsExchange className={className} />
    case 'var':
      return <IconDeviceTv className={className} />
    default:
      return null
  }
}

function getEventColor(type: EventType): string {
  switch (type) {
    case 'goal':
      return 'bg-white text-black'
    case 'yellow-card':
      return 'bg-yellow-400 text-black'
    case 'red-card':
      return 'bg-red-500 text-white'
    case 'missed-chance':
      return 'bg-neutral-400 text-black'
    case 'substitution':
      return 'bg-green-500 text-white'
    case 'var':
      return 'bg-blue-500 text-white'
    default:
      return 'bg-white text-black'
  }
}

function getEventLabel(type: EventType): string {
  switch (type) {
    case 'goal':
      return 'هدف'
    case 'yellow-card':
      return 'بطاقة صفراء'
    case 'red-card':
      return 'بطاقة حمراء'
    case 'missed-chance':
      return 'فرصة'
    case 'substitution':
      return 'تبديل'
    case 'var':
      return 'تقنية الفيديو'
    default:
      return ''
  }
}

export function VideoPlayer({ src }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0) // Live progress
  const [buffered, setBuffered] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  
  // Feature Toggles - Chat is independent, overlays share a single active state
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [activeMenu, setActiveMenu] = useState<'none' | 'stats' | 'cameras' | 'audio' | 'shared'>('none')
  const [showReactions, setShowReactions] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // Track seen events to prevent duplicate toasts
  const [seenEvents, setSeenEvents] = useState<Set<string>>(new Set())

  // Simulated Live Logic - Demo starts just before the craziness (e.g. at 14:30 / 870s to see the comeback?)
  // Or start at beginning. Let's start at 0 for full demo experience or keep 240 as safer start.
  // User asked to "scan it... so match...". Let's update Start Point to near the action if we want, 
  // but better to let user scrub. keeping 240s is fine.
  const DEMO_START_POINT = 240
  const [liveEdge, setLiveEdge] = useState(DEMO_START_POINT) // The "current" live moment in the video
  const [isLive, setIsLive] = useState(true) // Are we at the live edge?

  const [selectedEvent, setSelectedEvent] = useState<MatchEvent | null>(null)
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Local Fantasy Toast State for precise positioning
  const [fantasyToast, setFantasyToast] = useState<FantasyToastProps | null>(null)
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Ref to track liveEdge without triggering re-renders in useEffect
  const liveEdgeRef = useRef(liveEdge)
  const lastMenuInteractRef = useRef(0)
  useEffect(() => { liveEdgeRef.current = liveEdge }, [liveEdge])

  const resetHideTimeout = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
    setShowControls(true)
    
    // Don't auto-hide if chat, settings, or overlay menus are open
    if (isChatOpen || isSettingsOpen || activeMenu !== 'none') return

    const video = videoRef.current
    
    // Only auto-hide if playing (and video ref exists)
    if (video && !video.paused) {
      hideTimeoutRef.current = setTimeout(() => {
        if (!isSeeking && !selectedEvent) {
          setShowControls(false)
        }
      }, 3000) // Increased slightly for better UX
    }
  }, [isSeeking, selectedEvent, isChatOpen, isSettingsOpen, activeMenu])

  // Explicitly clear/reset timeout when menu state changes
  useEffect(() => {
      if (activeMenu !== 'none' || isChatOpen || isSettingsOpen) {
          if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
          setShowControls(true)
      } else {
          resetHideTimeout()
      }
  }, [activeMenu, isChatOpen, isSettingsOpen, resetHideTimeout])


  // Track initialization state: 'idle' -> 'seeking' -> 'ready'
  const initStateRef = useRef<'idle' | 'seeking' | 'ready'>('idle')

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleCanPlay = () => {
      setIsLoaded(true)
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration)

      // Only initialize once per page load
      if (initStateRef.current === 'idle') {
        initStateRef.current = 'seeking'

        // Set initial state
        setLiveEdge(DEMO_START_POINT)
        setCurrentTime(DEMO_START_POINT)
        setIsLive(true)

        // Seek to the demo start point
        video.currentTime = DEMO_START_POINT
      }
    }

    // Handle seek completion - only autoplay after initial seek succeeds
    const handleSeeked = () => {
      // Only autoplay on the first seek (initial load)
      if (initStateRef.current === 'seeking') {
        initStateRef.current = 'ready'
        video.play().catch(() => {
          // Autoplay may be blocked by browser policy, that's ok - user can click play
        })
      }
    }

    const handleTimeUpdate = () => {
      if (!video.duration || isSeeking) return

      // Update Live Edge: If we played past the old edge, the edge moves with us
      if (video.currentTime > liveEdgeRef.current) {
        setLiveEdge(video.currentTime)
      }

      // Check if we are "Live" (within 3 seconds of edge)
      const isAtLiveEdge = video.currentTime >= liveEdgeRef.current - 3
      setIsLive(isAtLiveEdge)

      // Calculate progress relative to liveEdge (0-100%)
      const currentLiveEdge = liveEdgeRef.current
      const currentProgress = (video.currentTime / currentLiveEdge) * 100
      setProgress(currentProgress)
      setCurrentTime(video.currentTime)
      
      // Check for events to trigger Fantasy Notification
      // Use a small window to detect the event (e.g., within 0.5s) to avoid double firing
      // We only care about HOME team events for this demo (AlAhly)
      const time = video.currentTime
      const triggeredEvent = MATCH_EVENTS.find(e => 
        Math.abs(e.timestamp - time) < 0.5 
      )

      if (triggeredEvent && !seenEvents.has(triggeredEvent.id)) {
          // Prevent toasts if we are watching history (not live)
          // Allow a small buffer (e.g., 5 seconds) to consider it "Live" for notification purposes
          const isWatchingHistory = Math.abs(video.currentTime - liveEdgeRef.current) > 5;
          
          if (isWatchingHistory) {
              return; 
          }

          // Determine points based on event type
          let points = 0
          
          if (triggeredEvent.type === 'goal') {
              // Goals are +6 usually
              points = 6 
          } else if (triggeredEvent.type === 'yellow-card') {
              points = -1
          } else if (triggeredEvent.type === 'red-card') {
              points = -3
          } else if (triggeredEvent.type === 'missed-chance') {
              points = -2
          } else if (triggeredEvent.type === 'substitution') {
                return // No toast for subs usually
          }

          if (points !== 0) {
             // Mark as seen immediately to prevent duplicate
             setSeenEvents(prev => {
                const newSet = new Set(prev)
                newSet.add(triggeredEvent.id)
                return newSet
             })

             // Determine image based on player name (Mock logic)
             // Default to shadcn placeholder
             let playerImage = "https://github.com/shadcn.png"
             
             // Local matches from /public/players
             if (triggeredEvent.playerName.includes("هيرنانديز")) playerImage = "/players/Theo Hernández.png"
             else if (triggeredEvent.playerName.includes("مالكوم")) playerImage = "/players/Malcom.png"
             else if (triggeredEvent.playerName.includes("توني")) playerImage = "/players/Ivan Toney.png"
             else if (triggeredEvent.playerName.includes("ديميرال")) playerImage = "/players/Merih Demiral.png"
             // Others keep default or external for now
             else if (triggeredEvent.playerName.includes("بنزيما")) playerImage = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Karim_Benzema_2022.jpg/800px-Karim_Benzema_2022.jpg"
             else if (triggeredEvent.playerName.includes("البريكان")) playerImage = "https://img.a.transfermarkt.technology/portrait/big/467773-1669288252.jpg?lm=1"

             // Clear existing timeout
             if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
             
             // Show toast locally
             setFantasyToast({
               playerName: triggeredEvent.playerName,
               points: Math.abs(points), 
               type: triggeredEvent.type as any,
               title: triggeredEvent.type === 'goal' ? "لاعبك سجّل هدفًــا!" : undefined,
               playerImage: playerImage
             })

             // Auto hide after 5 seconds
             toastTimeoutRef.current = setTimeout(() => {
                 setFantasyToast(null)
             }, 5000)
          }
      }
    }

    const handleProgress = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1)
        setBuffered((bufferedEnd / video.duration) * 100)
      }
    }

    const handlePlay = () => {
      setIsPlaying(true)
      resetHideTimeout()
    }
    const handlePause = () => {
      setIsPlaying(false) 
      resetHideTimeout()
    }
    const handleEnded = () => {
        // Reload the page to reset the demo state
        window.location.reload()
    }

    video.addEventListener("canplaythrough", handleCanPlay)
    video.addEventListener("timeupdate", handleTimeUpdate)
    video.addEventListener("progress", handleProgress)
    video.addEventListener("play", handlePlay)
    video.addEventListener("pause", handlePause)
    video.addEventListener("ended", handleEnded)
    video.addEventListener("loadedmetadata", handleLoadedMetadata)
    video.addEventListener("seeked", handleSeeked)

    resetHideTimeout()

    return () => {
      video.removeEventListener("canplaythrough", handleCanPlay)
      video.removeEventListener("timeupdate", handleTimeUpdate)
      video.removeEventListener("progress", handleProgress)
      video.removeEventListener("play", handlePlay)
      video.removeEventListener("pause", handlePause)
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      video.removeEventListener("seeked", handleSeeked)
      video.removeEventListener("ended", handleEnded)
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
    }
  }, [resetHideTimeout])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange)
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange)
  }, [])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play()
    } else {
      video.pause()
    }
    resetHideTimeout()
    setSelectedEvent(null)
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const video = videoRef.current
    const progressBar = progressRef.current
    if (!video || !progressBar) return

    const rect = progressBar.getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clickPosition = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const newTime = clickPosition * liveEdge
    
    video.currentTime = newTime
    setProgress((newTime / liveEdge) * 100)
    setCurrentTime(newTime)
    
    // Auto-update isLive
    setIsLive(newTime >= liveEdge - 3)
    
    resetHideTimeout()
    setSelectedEvent(null)
  }

  // Drag-to-seek gesture binding
  const bindDrag = useDrag(
    ({ xy: [x], first, last, event }) => {
      event?.stopPropagation()
      const progressBar = progressRef.current
      const video = videoRef.current
      if (!progressBar || !video) return

      const rect = progressBar.getBoundingClientRect()
      const dragPosition = Math.max(0, Math.min(1, (x - rect.left) / rect.width))
      const newTime = dragPosition * liveEdge

      if (first) {
        setIsSeeking(true)
      }

      // Update visual feedback during drag
      setProgress((newTime / liveEdge) * 100)

      if (last) {
        video.currentTime = newTime
        setCurrentTime(newTime)
        setIsLive(newTime >= liveEdge - 3)
        setIsSeeking(false)
        resetHideTimeout()
      }
    },
    { 
      filterTaps: true,
      pointer: { touch: true }
    }
  )


  const handleEventClick = (event: MatchEvent, e: React.MouseEvent) => {
    e.stopPropagation()
    // Cannot click future events (they shouldn't be rendered, but double check)
    if (event.timestamp > liveEdge) return

    setSelectedEvent(selectedEvent?.id === event.id ? null : event)
    
    const video = videoRef.current
    if (!video) return
    video.currentTime = event.timestamp
    if (!isPlaying) video.play()
    resetHideTimeout()
  }

  const jumpToLive = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = liveEdge
    video.play()
    setIsLive(true)
    resetHideTimeout()
    setSelectedEvent(null)
  }

  const toggleFullscreen = async () => {
    const container = containerRef.current
    if (!container) return

    if (!document.fullscreenElement) {
      await container.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
    resetHideTimeout()
  }

  const handleInteraction = () => {
    resetHideTimeout()
  }

  const toggleChat = () => {
    setIsChatOpen(current => !current)
  }
  // toggleOverlay function removed

  return (
    <motion.div
      ref={containerRef}
      className="w-full h-full bg-black overflow-hidden font-sans select-none flex"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Main Video Area */}
      <div className="relative flex-1 h-full min-w-0 bg-black group/video">
          
        {/* Video Element */}
        <div 
            className="absolute inset-0 w-full h-full" 
            onClick={() => {
            setSelectedEvent(null)
            
            // Prevent ghost clicks if a menu just closed
            if (Date.now() - lastMenuInteractRef.current < 200) return

            // Priority 1: Close active menus if open
            if (activeMenu !== 'none') {
                setActiveMenu('none')
                resetHideTimeout() // Keep controls visible
                return
            }

            // Priority 2: Close settings if open
            if (isSettingsOpen) {
                setIsSettingsOpen(false)
                resetHideTimeout()
                return
            }

            // Priority 3: Toggle Controls (Default)
            // Tap video to toggle controls visibility
            if (showControls) {
                 if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
                 setShowControls(false)
            } else {
                resetHideTimeout()
            }
            }}
        >
            <video
            ref={videoRef}
            src={src}
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-contain bg-black pointer-events-none"
            />

            {/* Feature Overlays NO LONGER NEEDED HERE - they are part of the buttons now */}



            {/* Center Play/Pause Button - Restored */}
            <AnimatePresence>
            {showControls && (
                <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
                >
                <button
                    onClick={(e) => {
                    e.stopPropagation()
                    togglePlay()
                    }}
                    className="w-24 h-24 flex items-center justify-center pointer-events-auto active:scale-95 transition-all group-hover/video:scale-110"
                >
                    <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                            key={isPlaying ? "pause" : "play"}
                            initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                            exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                            transition={{
                                type: "spring",
                                duration: 0.3,
                                bounce: 0,
                            }}
                            className="flex items-center justify-center"
                        >
                            {!isPlaying ? (
                            <CustomPlayIcon className="w-20 h-20 text-white ml-2 drop-shadow-lg" fill="currentColor" />
                            ) : (
                            <IconPlayerPause className="w-20 h-20 text-white drop-shadow-lg" fill="white" />
                            )}
                        </motion.div>
                    </AnimatePresence>
                </button>
                </motion.div>
            )}
            </AnimatePresence>

            {/* Top Gradient Overlay */}
            <AnimatePresence>
            {showControls && (
                <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none"
                />
            )}
            </AnimatePresence>

            {/* Top Bar - Title Only */}
            <AnimatePresence>
                {showControls && (
                    <motion.div 
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-50 pointer-events-auto"
                    >
                        {/* Left: Exit + Actions */}
                        <div className="flex items-center gap-[2px] text-white">
                            <button className="p-3 min-w-11 min-h-11 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors" aria-label="Close">
                                <IconX className="w-6 h-6" />
                            </button>
                            <button className="p-3 min-w-11 min-h-11 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors" aria-label="Cast">
                                <IconCast className="w-6 h-6" />
                            </button>
                            <button 
                                onClick={() => {
                                    const video = videoRef.current
                                    if (video && document.pictureInPictureEnabled) {
                                        if (document.pictureInPictureElement) {
                                            document.exitPictureInPicture()
                                        } else {
                                            video.requestPictureInPicture()
                                        }
                                    }
                                }}
                                className="p-3 min-w-11 min-h-11 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors" 
                                aria-label="Picture in Picture"
                            >
                                <IconPictureInPicture className="w-6 h-6" />
                            </button>
                            <SettingsMenu 
                                isOpen={isSettingsOpen} 
                                onOpenChange={(open) => {
                                    setIsSettingsOpen(open)
                                    // Close other menus if needed, or handle timeout
                                    if (open) {
                                      setActiveMenu('none') // Close bottom menus if opening top settings
                                    } else {
                                        setIsSettingsOpen(false)
                                        resetHideTimeout()
                                        lastMenuInteractRef.current = Date.now()
                                    }
                                }} 
                            />
                        </div>

                        {/* Right: Title Only */}
                        <div className="flex items-center gap-3">
                            <h1 className="text-white font-bold text-[16px] drop-shadow-md tracking-tight">الأهلي vs الهلال</h1>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Bottom Gradient Overlay */}
            <AnimatePresence>
            {showControls && (
                <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"
                />
            )}
            </AnimatePresence>

            {/* Controls Container */}
            <AnimatePresence>
            {showControls && isLoaded && (
                <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.15 }}
                className="absolute inset-x-0 bottom-0 px-8 pb-8 pt-12 z-50"
                onClick={(e) => e.stopPropagation()} 
                >
                <div className="flex flex-col gap-4">
                    {/* Progress Bar with Event ICONS */}
                    <div className="relative px-3 mb-2">
                    {/* Event Markers - filtered by liveEdge */}
                    <div className="absolute inset-x-3 -top-8 bottom-0 pointer-events-none z-20">
                        {MATCH_EVENTS.map((event) => {
                        if (event.timestamp > liveEdge) return null
                        return (
                            <motion.div
                            key={event.id}
                            initial={{ scale: 0, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            className="absolute top-0 bottom-0 -translate-x-1/2 z-30 flex flex-col items-center justify-end pb-3 gap-1"
                            style={{ left: `${(event.timestamp / liveEdge) * 100}%` }}
                            >
                            {/* Selected Event Popup - Moved to Timeline for Perfect Alignment */}
                            <AnimatePresence>
                            {selectedEvent?.id === event.id && showControls && (
                                <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                transition={{ duration: 0.2, type: "spring", stiffness: 300, damping: 25 }}
                                className="mb-3 z-50 pointer-events-none"
                                onClick={(e) => e.stopPropagation()}
                                >
                                {/* Tooltip Content */}
                                <div className="relative min-w-[220px]" dir="rtl">
                                    <div className="shadow-2xl text-right font-sans bg-[#191E1C]">
                                        {/* Top Row: Event Info */}
                                        <div className="flex items-center justify-between px-3 py-2.5 bg-[#191E1C] gap-4">
                                            <div className="flex items-center justify-center w-7 h-7 shrink-0">
                                                {event.team === 'home' ? (
                                                    <AlAhlyLogo className="w-full h-full" />
                                                ) : (
                                                    <AlHilalLogo className="w-full h-full" />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[13px] font-medium text-white/90 leading-none pt-0.5">{getEventLabel(event.type)}</span>
                                                <span className="text-[18px] font-bold text-white tracking-tight leading-none pt-0.5">{event.minute}</span>
                                            </div>
                                        </div>

                                        {/* Bottom Row: Player Info */}
                                        <div className="flex items-stretch bg-[#EEF2F7] h-[46px]">
                                            {/* Number Box - Always Green as per request */}
                                            <div className="w-[46px] flex items-center justify-center bg-[#06FF76] text-[#191E1C] font-bold text-lg shrink-0">
                                                {event.playerNumber > 0 ? event.playerNumber : '-'}
                                            </div>
                                            
                                            <div className="flex-1 flex items-center justify-start px-3">
                                                <span className="text-[15px] font-bold text-[#191E1C] leading-none truncate pt-0.5">
                                                    {event.playerName || "اسم اللاعب"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Chevron / Pointer */}
                                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#EEF2F7] rotate-45 transform translate-y-[-1px]" />
                                </div>
                                </motion.div>
                            )}
                            </AnimatePresence>

                            {/* Floating Icon */}
                            <button
                                type="button"
                                onClick={(e) => handleEventClick(event, e)}
                                className="transform transition-transform hover:scale-125 cursor-pointer pointer-events-auto pb-2"
                            >
                                <EventIcon type={event.type} className="w-5 h-5 drop-shadow-md text-white" filled />
                            </button>
                            
                            {/* Dot on timeline */}
                            <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                            </motion.div>
                        )
                        })}
                    </div>

                    {/* Progress Bar Track */}
                    <div
                        ref={progressRef}
                        {...bindDrag()}
                        className="relative h-1.5 cursor-pointer rounded-full bg-white/20 touch-none group hover:h-2 transition-all duration-200"
                        onClick={handleProgressClick}
                    >
                        {/* Buffer bar */}
                        <div
                        className="absolute h-full bg-white/30 rounded-full pointer-events-none"
                        style={{ width: `${Math.min(buffered * (duration / liveEdge), 100)}%` }}
                        />

                        {/* Progress Fill */}
                        <div
                        className="absolute h-full rounded-full bg-[#f14242] pointer-events-none relative" // Youtube red style
                        style={{ width: `${progress}%` }}
                        >
                            {/* Glowing tip */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#f14242] rounded-full shadow-[0_0_10px_2px_rgba(241,66,66,0.6)] opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        {/* Scrubber Thumb */}
                        <div
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full shadow-lg bg-[#f14242] scale-0 group-hover:scale-100 transition-transform duration-200 pointer-events-none"
                        style={{ left: `${progress}%` }}
                        />

                    </div>
                    </div>

                    {/* Controls Row - New Layout via Flex */}
                    <div className="flex items-center justify-between pointer-events-auto">
                        
                        {/* Left: Play/Pause, Live Indicator/Button */}
                        <div className="flex items-center gap-4">
                            <button onClick={togglePlay} className="hover:text-gray-300 text-white transition-colors w-7 h-7 flex items-center justify-center">
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.div
                                        key={isPlaying ? "pause" : "play"}
                                        initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                                        exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                                        transition={{
                                            type: "spring",
                                            duration: 0.3,
                                            bounce: 0,
                                        }}
                                        className="flex items-center justify-center"
                                    >
                                        {isPlaying ? <IconPlayerPause className="w-7 h-7" fill="currentColor" /> : <CustomPlayIcon className="w-7 h-7" fill="currentColor" />}
                                    </motion.div>
                                </AnimatePresence>
                            </button>
                            
                            {/* Smart Live Indicator - Shows status when live, becomes button when behind */}
                            {isLive ? (
                                <div className="flex items-center gap-[2px] ps-[20px] pe-[8px] py-[8px] bg-[rgba(239,70,50,0.12)] backdrop-blur-[10px] rounded-full select-none transition-all">
                                    <span className="text-[#f7f8f8] text-[14px] font-medium leading-none pt-1 tracking-[-0.18px]">مباشــر</span>
                                    <div className="w-[24px] h-[24px] flex items-center justify-center">
                                        <div className="w-[8px] h-[8px] bg-[#ef4632] rounded-full" />
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={jumpToLive}
                                    className="flex items-center gap-[2px] ps-[20px] pe-[8px] py-[8px] bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.2)] backdrop-blur-[10px] rounded-full transition-all select-none group"
                                >
                                    <span className="text-[#f7f8f8] text-[14px] font-medium leading-none pt-1 tracking-[-0.18px]">العودة إلى المباشــر</span>
                                    <div className="w-[24px] h-[24px] flex items-center justify-center">
                                        <div className="w-[8px] h-[8px] bg-[rgba(255,255,255,0.5)] group-hover:bg-white transition-colors rounded-full" />
                                    </div>
                                </button>
                            )}
                        </div>


                        {/* Right: Feature Toggles + Fullscreen */}
                        <div className="flex items-center gap-3">


                            {/* Feature Icons */}
                            <button 
                                onClick={toggleChat}
                                className={`p-3 min-w-11 min-h-11 flex items-center justify-center rounded-full transition-all border border-white/5 ${isChatOpen ? 'bg-white text-black' : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20'}`}
                                aria-label="Chat"
                            >
                                <IconMessageCircle className="w-5 h-5" />
                            </button>

                            <div className={`flex items-center gap-[2px] rounded-full px-1 py-1 transition-all duration-300 ${activeMenu === 'none' ? 'bg-white/10 backdrop-blur-md border border-white/5' : 'bg-transparent border-transparent'}`}>
                                
                                <div className={`transition-opacity duration-300 ${activeMenu !== 'none' && activeMenu !== 'stats' ? 'opacity-0 pointer-events-none' : ''}`}>
                                   <StatsMenu isOpen={activeMenu === 'stats'} onOpenChange={(open) => {
                                      if (open) setActiveMenu('stats')
                                      else {
                                          setActiveMenu('none')
                                          lastMenuInteractRef.current = Date.now()
                                      }
                                   }} />
                                </div>

                                <div className={`transition-opacity duration-300 ${activeMenu !== 'none' && activeMenu !== 'cameras' ? 'opacity-0 pointer-events-none' : ''}`}>
                                    <CameraMenu isOpen={activeMenu === 'cameras'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('cameras')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} />
                                </div>

                                <div className={`transition-opacity duration-300 ${activeMenu !== 'none' && activeMenu !== 'audio' ? 'opacity-0 pointer-events-none' : ''}`}>
                                    <AudioMenu isOpen={activeMenu === 'audio'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('audio')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} /> 
                                </div>
                                
                                <div className={`transition-opacity duration-300 ${activeMenu !== 'none' && activeMenu !== 'shared' ? 'opacity-0 pointer-events-none' : ''}`}>
                                    <SharedMenu isOpen={activeMenu === 'shared'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('shared')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} /> 
                                </div>

                            </div>

                            <button onClick={toggleFullscreen} className="p-3 min-w-11 min-h-11 flex items-center justify-center text-white hover:scale-110 transition-transform">
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.div
                                        key={isFullscreen ? "minimize" : "maximize"}
                                        initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                                        exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
                                        transition={{
                                            type: "spring",
                                            duration: 0.3,
                                            bounce: 0,
                                        }}
                                        className="flex items-center justify-center"
                                    >
                                        {isFullscreen ? <IconMinimize className="w-6 h-6" /> : <IconMaximize className="w-6 h-6" />}
                                    </motion.div>
                                </AnimatePresence>
                            </button>
                        </div>
                    </div>
                </div>
                </motion.div>
            )}
            </AnimatePresence>

            {/* Local Fantasy Toast - Positioned Bottom Right above controls */}
            <AnimatePresence>
                {fantasyToast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="absolute bottom-36 right-6 z-40"
                    >
                        <FantasyToastContent {...fantasyToast} />
                    </motion.div>
                )}
            </AnimatePresence>
            

        </div>
      </div>

      {/* Side Chat Panel - Resizes Video */}
      <AnimatePresence>
        {isChatOpen && (
           <motion.div
             onClick={(e) => e.stopPropagation()}
             initial={{ width: 0, opacity: 0 }}
             animate={{ width: 360, opacity: 1 }}
             exit={{ width: 0, opacity: 0 }}
             transition={{ duration: 0.3, ease: 'easeInOut' }}
             className="relative h-full border-l border-white/10"
           >
              <LiveChat isOpen={true} onClose={() => setIsChatOpen(false)} />
           </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  )
}

