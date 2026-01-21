"use client"

import React from "react"
import { useRef, useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Play, Pause, Volume2, VolumeX, Volume1, Maximize, Minimize } from "lucide-react"

interface VideoPlayerProps {
  src: string
}

// Match event types for soccer
type EventType = 'goal' | 'yellow-card' | 'red-card' | 'missed-chance' | 'substitution' | 'var'

interface MatchEvent {
  id: string
  type: EventType
  time: number // percentage position on timeline (0-100)
  minute: string // match minute display
  team: 'home' | 'away'
  playerName: string
  playerNumber: number
  description: string
}

// Demo match events
const MATCH_EVENTS: MatchEvent[] = [
  { id: '1', type: 'missed-chance', time: 8, minute: "7'", team: 'home', playerName: 'Salah', playerNumber: 11, description: 'Shot on target saved' },
  { id: '2', type: 'goal', time: 18, minute: "17'", team: 'home', playerName: 'Ronaldo', playerNumber: 7, description: 'Goal from penalty kick' },
  { id: '3', type: 'yellow-card', time: 28, minute: "26'", team: 'away', playerName: 'Martinez', playerNumber: 5, description: 'Tactical foul' },
  { id: '4', type: 'goal', time: 42, minute: "39'", team: 'away', playerName: 'Messi', playerNumber: 10, description: 'Left-footed shot from outside the box' },
  { id: '5', type: 'substitution', time: 52, minute: "48'", team: 'home', playerName: 'Vinicius Jr', playerNumber: 20, description: 'Substitution in' },
  { id: '6', type: 'var', time: 62, minute: "58'", team: 'home', playerName: '', playerNumber: 0, description: 'VAR Review - No penalty' },
  { id: '7', type: 'red-card', time: 72, minute: "68'", team: 'away', playerName: 'Ramos', playerNumber: 4, description: 'Second yellow card' },
  { id: '8', type: 'goal', time: 85, minute: "82'", team: 'home', playerName: 'Haaland', playerNumber: 9, description: 'Header from corner kick' },
]

// Event icon components
function GoalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function YellowCardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <rect x="6" y="3" width="12" height="18" rx="2" fill="#FACC15" />
    </svg>
  )
}

function RedCardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <rect x="6" y="3" width="12" height="18" rx="2" fill="#EF4444" />
    </svg>
  )
}

function MissedChanceIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function SubstitutionIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 17L17 7" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
      <path d="M7 7L17 17" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function VARIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <rect x="2" y="5" width="20" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x="12" y="15" textAnchor="middle" fill="currentColor" fontSize="8" fontWeight="bold">VAR</text>
    </svg>
  )
}

function EventIcon({ type, className }: { type: EventType; className?: string }) {
  switch (type) {
    case 'goal':
      return <GoalIcon className={className} />
    case 'yellow-card':
      return <YellowCardIcon className={className} />
    case 'red-card':
      return <RedCardIcon className={className} />
    case 'missed-chance':
      return <MissedChanceIcon className={className} />
    case 'substitution':
      return <SubstitutionIcon className={className} />
    case 'var':
      return <VARIcon className={className} />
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
      return 'GOAL'
    case 'yellow-card':
      return 'Yellow Card'
    case 'red-card':
      return 'Red Card'
    case 'missed-chance':
      return 'Chance'
    case 'substitution':
      return 'Substitution'
    case 'var':
      return 'VAR Review'
    default:
      return ''
  }
}

export function VideoPlayer({ src }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const [volume, setVolume] = useState(1)
  const [progress, setProgress] = useState(100)
  const [buffered, setBuffered] = useState(100)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const [isLive, setIsLive] = useState(true)
  const [behindLiveSeconds, setBehindLiveSeconds] = useState(0)
  const [hoveredEvent, setHoveredEvent] = useState<MatchEvent | null>(null)
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const resetHideTimeout = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
    setShowControls(true)
    hideTimeoutRef.current = setTimeout(() => {
      if (!isSeeking && !hoveredEvent) {
        setShowControls(false)
        setShowVolumeSlider(false)
      }
    }, 3000)
  }, [isSeeking, hoveredEvent])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleCanPlay = () => {
      setIsLoaded(true)
      setDuration(video.duration)
      video.play().catch(() => {})
    }

    const handleTimeUpdate = () => {
      if (video.duration && !isSeeking) {
        const currentProgress = (video.currentTime / video.duration) * 100
        setProgress(currentProgress)
        setCurrentTime(video.currentTime)
        
        const secondsBehind = video.duration - video.currentTime
        setBehindLiveSeconds(secondsBehind)
        setIsLive(secondsBehind < 2)
      }
    }

    const handleProgress = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1)
        setBuffered((bufferedEnd / video.duration) * 100)
      }
    }

    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleLoadedMetadata = () => {
      setDuration(video.duration)
      video.currentTime = video.duration - 0.1
    }

    video.addEventListener("canplaythrough", handleCanPlay)
    video.addEventListener("timeupdate", handleTimeUpdate)
    video.addEventListener("progress", handleProgress)
    video.addEventListener("play", handlePlay)
    video.addEventListener("pause", handlePause)
    video.addEventListener("loadedmetadata", handleLoadedMetadata)

    resetHideTimeout()

    return () => {
      video.removeEventListener("canplaythrough", handleCanPlay)
      video.removeEventListener("timeupdate", handleTimeUpdate)
      video.removeEventListener("progress", handleProgress)
      video.removeEventListener("play", handlePlay)
      video.removeEventListener("pause", handlePause)
      video.removeEventListener("loadedmetadata", handleLoadedMetadata)
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current)
    }
  }, [resetHideTimeout, isSeeking])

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
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setIsMuted(video.muted)
    resetHideTimeout()
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const newVolume = parseFloat(e.target.value)
    video.volume = newVolume
    setVolume(newVolume)
    if (newVolume === 0) {
      video.muted = true
      setIsMuted(true)
    } else if (isMuted) {
      video.muted = false
      setIsMuted(false)
    }
    resetHideTimeout()
  }

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current
    const progressBar = progressRef.current
    if (!video || !progressBar) return

    const rect = progressBar.getBoundingClientRect()
    const clickPosition = (e.clientX - rect.left) / rect.width
    const newTime = clickPosition * video.duration
    video.currentTime = newTime
    setProgress(clickPosition * 100)
    setCurrentTime(newTime)
    resetHideTimeout()
  }

  const jumpToEvent = (event: MatchEvent) => {
    const video = videoRef.current
    if (!video) return
    const newTime = (event.time / 100) * video.duration
    video.currentTime = newTime
    video.play()
    resetHideTimeout()
  }

  const jumpToLive = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = video.duration - 0.1
    video.play()
    setIsLive(true)
    resetHideTimeout()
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

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: isLoaded ? 1 : 0 }}
      transition={{ duration: 0.4 }}
      className="relative w-full h-full bg-black overflow-hidden group"
      onMouseMove={handleInteraction}
      onTouchStart={handleInteraction}
    >
      {/* Video Element */}
      <div className="relative w-full h-full">
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-contain bg-black cursor-pointer"
          onClick={togglePlay}
        />

        {/* LIVE Badge - Top Left */}
        <AnimatePresence>
          {showControls && isLoaded && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-4 left-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : 'bg-neutral-400'}`} />
                  <span className="text-white text-sm font-bold tracking-wide">
                    {isLive ? 'LIVE' : `${Math.floor(behindLiveSeconds)}s behind`}
                  </span>
                </div>
                {/* Match Score */}
                <div className="flex items-center gap-2 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1.5">
                  <span className="text-white text-sm font-bold">HOME 2 - 1 AWAY</span>
                  <span className="text-neutral-400 text-sm">82'</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Viewer Count - Top Right */}
        <AnimatePresence>
          {showControls && isLoaded && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-4 right-4"
            >
              <div className="flex items-center gap-2 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-1.5">
                <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
                <span className="text-white text-sm font-medium">128.4K watching</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Event Popup on Hover */}
        <AnimatePresence>
          {hoveredEvent && showControls && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-28 left-1/2 -translate-x-1/2 z-50"
              style={{ left: `${hoveredEvent.time}%`, transform: `translateX(-50%)` }}
            >
              <div className="bg-neutral-900/95 backdrop-blur-sm rounded-xl p-4 shadow-2xl border border-white/10 min-w-[240px]">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${getEventColor(hoveredEvent.type)}`}>
                    <EventIcon type={hoveredEvent.type} className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-bold text-sm">{getEventLabel(hoveredEvent.type)}</span>
                      <span className="text-neutral-400 text-xs">{hoveredEvent.minute}</span>
                    </div>
                    {hoveredEvent.playerName && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold px-1.5 py-0.5 rounded ${hoveredEvent.team === 'home' ? 'bg-blue-600' : 'bg-green-600'}`}>
                          {hoveredEvent.playerNumber}
                        </span>
                        <span className="text-white text-sm font-medium">{hoveredEvent.playerName}</span>
                      </div>
                    )}
                    <p className="text-neutral-400 text-xs">{hoveredEvent.description}</p>
                  </div>
                </div>
                {/* Tooltip arrow */}
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-neutral-900/95 rotate-45 border-r border-b border-white/10" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center Play/Pause Indicator */}
        <AnimatePresence>
          {!isPlaying && showControls && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <div className="w-20 h-20 rounded-full bg-black/60 flex items-center justify-center">
                <Play className="w-10 h-10 text-white ml-1" fill="white" />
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
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/95 via-black/60 to-transparent pointer-events-none"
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
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 bottom-0 px-4 pb-4 pt-8 sm:px-6 sm:pb-6"
            >
              {/* Progress Bar with Event Markers */}
              <div className="relative mb-4">
                {/* Event Markers - positioned above the progress bar */}
                <div className="absolute -top-8 inset-x-0 h-8 pointer-events-none">
                  {MATCH_EVENTS.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-auto transition-transform hover:scale-125 focus:outline-none"
                      style={{ left: `${event.time}%` }}
                      onClick={() => jumpToEvent(event)}
                      onMouseEnter={() => setHoveredEvent(event)}
                      onMouseLeave={() => setHoveredEvent(null)}
                      aria-label={`${getEventLabel(event.type)} at ${event.minute}`}
                    >
                      <div className={`p-1.5 rounded-full ${getEventColor(event.type)} shadow-lg`}>
                        <EventIcon type={event.type} className="w-4 h-4" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Progress Bar */}
                <div
                  ref={progressRef}
                  className="relative h-1.5 group/progress cursor-pointer hover:h-2 transition-all rounded-full"
                  onClick={handleProgressClick}
                >
                  {/* Background */}
                  <div className="absolute inset-0 bg-white/20 rounded-full" />
                  
                  {/* Buffered */}
                  <div
                    className="absolute inset-y-0 left-0 bg-white/40 rounded-full"
                    style={{ width: `${buffered}%` }}
                  />
                  
                  {/* Progress */}
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full transition-colors ${
                      isLive ? 'bg-red-600' : 'bg-neutral-400'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                  
                  {/* Live Edge Indicator */}
                  <div className="absolute top-1/2 right-0 -translate-y-1/2 w-4 h-4 bg-red-600 rounded-full animate-pulse shadow-lg shadow-red-500/50" />
                  
                  {/* Scrubber */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity shadow-lg ${
                      isLive ? 'bg-red-600' : 'bg-white'
                    }`}
                    style={{ left: `calc(${progress}% - 8px)` }}
                  />
                </div>
              </div>

              {/* Controls Row */}
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                {/* Left Controls */}
                <div className="flex items-center gap-1 sm:gap-2">
                  {/* Play/Pause */}
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 sm:w-7 sm:h-7" fill="white" />
                    ) : (
                      <Play className="w-6 h-6 sm:w-7 sm:h-7" fill="white" />
                    )}
                  </button>

                  {/* Volume */}
                  <div
                    className="relative flex items-center"
                    onMouseEnter={() => setShowVolumeSlider(true)}
                    onMouseLeave={() => setShowVolumeSlider(false)}
                  >
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      <VolumeIcon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </button>

                    {/* Volume Slider */}
                    <div
                      className={`overflow-hidden transition-all duration-200 ${
                        showVolumeSlider ? "w-24 opacity-100 ml-1" : "w-0 opacity-0"
                      }`}
                    >
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                        aria-label="Volume"
                      />
                    </div>
                  </div>

                  {/* Live Badge / Jump to Live Button */}
                  <button
                    type="button"
                    onClick={jumpToLive}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full transition-all touch-manipulation ml-2 font-bold text-sm ${
                      isLive 
                        ? 'bg-red-600 text-white cursor-default shadow-lg shadow-red-500/30' 
                        : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white border border-neutral-600'
                    }`}
                    disabled={isLive}
                    aria-label={isLive ? "Watching live" : "Jump to live"}
                  >
                    <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-white' : 'bg-red-500 animate-pulse'}`} />
                    <span className="uppercase tracking-wider">
                      {isLive ? 'Live' : 'Go Live'}
                    </span>
                  </button>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-2">
                  {/* Fullscreen */}
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation"
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize className="w-6 h-6 sm:w-7 sm:h-7" />
                    ) : (
                      <Maximize className="w-6 h-6 sm:w-7 sm:h-7" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
