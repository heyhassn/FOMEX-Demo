"use client"

import { useRef, useEffect, useState } from "react"
import { motion } from "framer-motion"

interface VideoPlayerProps {
  src: string
}

export function VideoPlayer({ src }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleCanPlay = () => {
      setIsLoaded(true)
      video.play().catch(() => {
        // Autoplay may be blocked, video will still be interactive
      })
    }

    video.addEventListener("canplaythrough", handleCanPlay)
    
    return () => {
      video.removeEventListener("canplaythrough", handleCanPlay)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: isLoaded ? 1 : 0, 
        scale: isLoaded ? 1 : 0.95 
      }}
      transition={{ 
        duration: 0.6, 
        ease: [0.22, 1, 0.36, 1] 
      }}
      className="relative w-full h-full flex items-center justify-center"
    >
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="max-w-[90%] max-h-[90%] w-auto h-auto object-contain"
      />
    </motion.div>
  )
}
