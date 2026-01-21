"use client"

import React from "react"

import { useRef, useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Maximize,
  Minimize,
  Settings,
  SkipBack,
  SkipForward,
} from "lucide-react"

interface VideoPlayerProps {
  src: string
}

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return "0:00"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

export function VideoPlayer({ src }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const [volume, setVolume] = useState(1)
  const [progress, setProgress] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverPosition, setHoverPosition] = useState(0)
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const resetHideTimeout = useCallback(() => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current)
    }
    setShowControls(true)
    hideTimeoutRef.current = setTimeout(() => {
      if (!isSeeking) {
        setShowControls(false)
        setShowVolumeSlider(false)
      }
    }, 3000)
  }, [isSeeking])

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
        setProgress((video.currentTime / video.duration) * 100)
        setCurrentTime(video.currentTime)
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
    const handleLoadedMetadata = () => setDuration(video.duration)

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

  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current
    const progressBar = progressRef.current
    if (!video || !progressBar) return

    const rect = progressBar.getBoundingClientRect()
    const hoverPosition = (e.clientX - rect.left) / rect.width
    setHoverTime(hoverPosition * video.duration)
    setHoverPosition(e.clientX - rect.left)
  }

  const skip = (seconds: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds))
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
      onMouseLeave={() => setHoverTime(null)}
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
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/50 to-transparent pointer-events-none"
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
              className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-8 sm:px-4 sm:pb-4"
            >
              {/* Progress Bar */}
              <div
                ref={progressRef}
                className="relative h-1 group/progress cursor-pointer mb-3 hover:h-1.5 transition-all"
                onClick={handleProgressClick}
                onMouseMove={handleProgressHover}
                onMouseLeave={() => setHoverTime(null)}
              >
                {/* Background */}
                <div className="absolute inset-0 bg-white/30 rounded-full" />
                
                {/* Buffered */}
                <div
                  className="absolute inset-y-0 left-0 bg-white/50 rounded-full"
                  style={{ width: `${buffered}%` }}
                />
                
                {/* Progress */}
                <div
                  className="absolute inset-y-0 left-0 bg-red-600 rounded-full"
                  style={{ width: `${progress}%` }}
                />
                
                {/* Scrubber */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-red-600 rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity"
                  style={{ left: `calc(${progress}% - 6px)` }}
                />

                {/* Hover Time Preview */}
                {hoverTime !== null && (
                  <div
                    className="absolute -top-8 px-2 py-1 bg-black/90 text-white text-xs rounded transform -translate-x-1/2"
                    style={{ left: hoverPosition }}
                  >
                    {formatTime(hoverTime)}
                  </div>
                )}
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
                      <Pause className="w-5 h-5 sm:w-6 sm:h-6" fill="white" />
                    ) : (
                      <Play className="w-5 h-5 sm:w-6 sm:h-6" fill="white" />
                    )}
                  </button>

                  {/* Skip Back */}
                  <button
                    type="button"
                    onClick={() => skip(-10)}
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation hidden sm:block"
                    aria-label="Skip back 10 seconds"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>

                  {/* Skip Forward */}
                  <button
                    type="button"
                    onClick={() => skip(10)}
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation hidden sm:block"
                    aria-label="Skip forward 10 seconds"
                  >
                    <SkipForward className="w-5 h-5" />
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
                      <VolumeIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Volume Slider */}
                    <div
                      className={`overflow-hidden transition-all duration-200 ${
                        showVolumeSlider ? "w-20 opacity-100 ml-1" : "w-0 opacity-0"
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

                  {/* Time Display */}
                  <div className="text-white text-xs sm:text-sm font-medium ml-2 tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <span className="text-white/60 mx-1">/</span>
                    <span className="text-white/60">{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-1 sm:gap-2">
                  {/* Settings */}
                  <button
                    type="button"
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation hidden sm:block"
                    aria-label="Settings"
                  >
                    <Settings className="w-5 h-5" />
                  </button>

                  {/* Fullscreen */}
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 text-white hover:bg-white/10 rounded-full transition-colors touch-manipulation"
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize className="w-5 h-5 sm:w-6 sm:h-6" />
                    ) : (
                      <Maximize className="w-5 h-5 sm:w-6 sm:h-6" />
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
