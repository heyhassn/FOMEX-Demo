"use client"

import React from "react"
import { useRef, useEffect, useState, useCallback } from "react"
import { CustomPlayIcon } from "./custom-play-icon"
import { motion, AnimatePresence } from "framer-motion"
import { useDrag } from "@use-gesture/react"
import {
  IconPlayerPause,
  IconMaximize,
  IconMinimize,
  IconBallFootball,
  IconRectangleVertical,
  IconStar,
  IconArrowsExchange,
  IconDeviceTv,
  IconMessageCircle,
  IconX,
  IconCast,
  IconPictureInPicture,
} from "@tabler/icons-react"
import { LiveChat } from "./live-chat"
import { CameraMenu, StatsMenu, AudioMenu, SharedMenu, SettingsMenu, FantasyToastContent, type FantasyToastProps } from "./video-overlays"
import { AlAhlyLogo } from "./alahly"
import { AlHilalLogo } from "./alhilal"

// Data imports
import { MATCH_EVENTS, getPlayerImage, type MatchEvent, type EventType } from "@/data/match-events"

// Constants
import {
  DEMO_START_POINT,
  CONTROLS_HIDE_DELAY,
  LIVE_EDGE_THRESHOLD,
  HISTORY_THRESHOLD,
  EVENT_TRIGGER_WINDOW,
  FANTASY_TOAST_DURATION,
  MENU_CLOSE_DEBOUNCE,
  FANTASY_POINTS,
} from "@/lib/constants"

// Types
import type { VideoPlayerProps, MenuType } from "@/types"

function EventIcon({ type, className, filled = false }: { type: EventType; className?: string; filled?: boolean }): JSX.Element | null {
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

export function VideoPlayer({ src }: VideoPlayerProps): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)

  // Feature Toggles - Chat is independent, overlays share a single active state
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [activeMenu, setActiveMenu] = useState<MenuType>('none')
  const [showReactions, setShowReactions] = useState(false)

  // Track seen events to prevent duplicate toasts
  const [seenEvents, setSeenEvents] = useState<Set<string>>(new Set())

  // Simulated Live Logic - Demo starts at DEMO_START_POINT
  const [liveEdge, setLiveEdge] = useState(DEMO_START_POINT)
  const [isLive, setIsLive] = useState(true)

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
    if (isChatOpen || activeMenu !== 'none') return

    const video = videoRef.current
    
    // Only auto-hide if playing (and video ref exists)
    if (video && !video.paused) {
      hideTimeoutRef.current = setTimeout(() => {
        if (!isSeeking && !selectedEvent) {
          setShowControls(false)
        }
      }, CONTROLS_HIDE_DELAY)
    }
  }, [isSeeking, selectedEvent, isChatOpen, activeMenu])

  // Explicitly clear/reset timeout when menu state changes
  useEffect(() => {
      if (activeMenu !== 'none' || isChatOpen) {
          if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
          setShowControls(true)
      } else {
          resetHideTimeout()
      }
  }, [activeMenu, isChatOpen, resetHideTimeout])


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

      // Check if we are "Live" (within threshold of edge)
      const isAtLiveEdge = video.currentTime >= liveEdgeRef.current - LIVE_EDGE_THRESHOLD
      setIsLive(isAtLiveEdge)

      // Calculate progress relative to liveEdge (0-100%)
      const currentLiveEdge = liveEdgeRef.current
      const currentProgress = (video.currentTime / currentLiveEdge) * 100
      setProgress(currentProgress)
      setCurrentTime(video.currentTime)
      
      // Check for events to trigger Fantasy Notification
      const time = video.currentTime
      const triggeredEvent = MATCH_EVENTS.find(e =>
        Math.abs(e.timestamp - time) < EVENT_TRIGGER_WINDOW
      )

      if (triggeredEvent && !seenEvents.has(triggeredEvent.id)) {
          // Prevent toasts if we are watching history (not live)
          const isWatchingHistory = Math.abs(video.currentTime - liveEdgeRef.current) > HISTORY_THRESHOLD;
          
          if (isWatchingHistory) {
              return; 
          }

          // Determine points based on event type
          let points = 0

          if (triggeredEvent.type === 'goal') {
              points = FANTASY_POINTS.goal
          } else if (triggeredEvent.type === 'yellow-card') {
              points = FANTASY_POINTS.yellowCard
          } else if (triggeredEvent.type === 'red-card') {
              points = FANTASY_POINTS.redCard
          } else if (triggeredEvent.type === 'missed-chance') {
              points = FANTASY_POINTS.missedChance
          } else if (triggeredEvent.type === 'substitution') {
              return // No toast for substitutions
          }

          if (points !== 0) {
             // Mark as seen immediately to prevent duplicate
             setSeenEvents(prev => {
                const newSet = new Set(prev)
                newSet.add(triggeredEvent.id)
                return newSet
             })

             // Get player image from data mapping
             const playerImage = getPlayerImage(triggeredEvent.playerName)

             // Clear existing timeout
             if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current)
             
             // Show toast locally
             setFantasyToast({
               playerName: triggeredEvent.playerName,
               points: Math.abs(points),
               type: triggeredEvent.type as FantasyToastProps['type'],
               title: triggeredEvent.type === 'goal' ? "لاعبك سجّل هدفًــا!" : undefined,
               playerImage: playerImage
             })

             // Auto hide after duration
             toastTimeoutRef.current = setTimeout(() => {
                 setFantasyToast(null)
             }, FANTASY_TOAST_DURATION)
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
    setIsLive(newTime >= liveEdge - LIVE_EDGE_THRESHOLD)
    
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
        setIsLive(newTime >= liveEdge - LIVE_EDGE_THRESHOLD)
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

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch (error) {
      // Fullscreen may not be supported or may be blocked by browser
      console.warn('Fullscreen toggle failed:', error)
    }
    resetHideTimeout()
  }

  const togglePictureInPicture = async () => {
    const video = videoRef.current
    if (!video || !document.pictureInPictureEnabled) return

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture()
      } else {
        await video.requestPictureInPicture()
      }
    } catch (error) {
      // PiP may not be supported or may be blocked
      console.warn('Picture-in-Picture toggle failed:', error)
    }
  }

  const toggleChat = () => {
    setIsChatOpen(current => !current)
  }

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
            if (Date.now() - lastMenuInteractRef.current < MENU_CLOSE_DEBOUNCE) return

            // Priority 1: Close active menus if open
            if (activeMenu !== 'none') {
                setActiveMenu('none')
                resetHideTimeout() // Keep controls visible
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

            {/* Center Play/Pause Button */}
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

            {/* Full Screen Overlay */}
            <AnimatePresence>
            {showControls && (
                <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.30) 0%, rgba(0, 0, 0, 0.00) 16.67%), rgba(0, 0, 0, 0.30)' }}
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
                            <button className="p-3 min-w-11 min-h-11 flex items-center justify-center rounded-full transition-colors" aria-label="Close">
                                <IconX className="w-6 h-6" />
                            </button>
                            <button className="p-3 min-w-11 min-h-11 flex items-center justify-center rounded-full transition-colors" aria-label="Cast">
                                <IconCast className="w-6 h-6" />
                            </button>
                            <button
                                onClick={togglePictureInPicture}
                                className="p-3 min-w-11 min-h-11 flex items-center justify-center rounded-full transition-colors"
                                aria-label="Picture in Picture"
                            >
                                <IconPictureInPicture className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Right: Title Only */}
                        <div className="flex items-center gap-3">
                            <h1 className="text-white font-bold text-[16px] drop-shadow-md tracking-tight">الأهلي vs الهلال</h1>
                        </div>
                    </motion.div>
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
                                                <span className="text-[13px] font-medium text-[#E6E6E6] leading-none pt-0.5">{getEventLabel(event.type)}</span>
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
                            <div className="w-1.5 h-1.5 rounded-full bg-[#808080]" />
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
                    <div className="flex items-center justify-between pointer-events-auto relative z-50">
                        
                        {/* Left: Play/Pause, Live Indicator/Button */}
                        <div className="flex items-center gap-2">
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
                                <div className="flex items-center gap-[2px] ps-[20px] pe-[8px] py-[12px] bg-[rgba(239,70,50,0.12)] backdrop-blur-[10px] rounded-full select-none transition-all">
                                    <span className="text-[#f7f8f8] text-[14px] font-medium leading-none pt-1 tracking-[-0.18px]">مباشــر</span>
                                    <div className="w-[24px] h-[24px] flex items-center justify-center">
                                        <div className="w-[8px] h-[8px] bg-[#ef4632] rounded-full" />
                                    </div>
                                </div>
                            ) : (
                                <button
                                    onClick={jumpToLive}
                                    className="flex items-center gap-[2px] ps-[20px] pe-[8px] py-[12px] bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.2)] backdrop-blur-[10px] rounded-full transition-all select-none group"
                                >
                                    <span className="text-[#f7f8f8] text-[14px] font-medium leading-none pt-1 tracking-[-0.18px]">العودة إلى المباشــر</span>
                                    <div className="w-[24px] h-[24px] flex items-center justify-center">
                                        <div className="w-[8px] h-[8px] bg-[#808080] group-hover:bg-white transition-colors rounded-full" />
                                    </div>
                                </button>
                            )}
                            {/* Group 2: Viewing Options (Wrapped in Pill) */}
                            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-full p-[2px]">
                                <div>
                                    <CameraMenu isOpen={activeMenu === 'cameras'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('cameras')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} />
                                </div>

                                <div>
                                    <AudioMenu isOpen={activeMenu === 'audio'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('audio')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} /> 
                                </div>

                                <div>
                                    <SettingsMenu isOpen={activeMenu === 'settings'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('settings')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} /> 
                                </div>
                            </div>
                        </div>


                        {/* Right: Feature Toggles + Fullscreen */}
                        <div className="flex items-center gap-2">
                            {/* Group 1: Features (Stats, Shared, Chat) wrapped in Pill */}
                            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-full p-[2px]">
                                <div>
                                   <StatsMenu isOpen={activeMenu === 'stats'} onOpenChange={(open) => {
                                      if (open) setActiveMenu('stats')
                                      else {
                                          setActiveMenu('none')
                                          lastMenuInteractRef.current = Date.now()
                                      }
                                   }} />
                                </div>

                                <div>
                                    <SharedMenu isOpen={activeMenu === 'shared'} onOpenChange={(open) => {
                                        if (open) setActiveMenu('shared')
                                        else {
                                            setActiveMenu('none')
                                            lastMenuInteractRef.current = Date.now()
                                        }
                                    }} /> 
                                </div>

                                <button 
                                    onClick={toggleChat}
                                    className={`w-11 h-11 flex items-center justify-center rounded-full transition-all ${isChatOpen ? 'bg-white text-black' : 'text-white'}`}
                                    aria-label="Chat"
                                >
                                    <IconMessageCircle className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Group 2: Player Display (Fullscreen) wrapped in Pill */}
                            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-full p-[2px]">
                                <button onClick={toggleFullscreen} className="w-11 h-11 flex items-center justify-center text-white transition-transform">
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
                                            {isFullscreen ? <IconMinimize className="w-5 h-5" /> : <IconMaximize className="w-5 h-5" />}
                                        </motion.div>
                                    </AnimatePresence>
                                </button>
                            </div>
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
                        className="absolute bottom-40 right-6 z-40"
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

