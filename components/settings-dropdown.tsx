"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { IconCheck } from "@tabler/icons-react"

interface SettingsDropdownProps {
  isOpen: boolean
  onClose: () => void
}

// Quality options matching the Figma design
const qualityOptions = [
  { id: 'max', label: 'قصوى' },
  { id: 'high', label: 'عالية' },
  { id: 'medium', label: 'متوسطة' },
  { id: 'low', label: 'منخفضة' },
  { id: 'weak', label: 'ضعيفة' },
  { id: 'auto', label: 'تلقائـي' },
]

export function SettingsDropdown({ isOpen, onClose }: SettingsDropdownProps) {
  const [selectedQuality, setSelectedQuality] = React.useState('weak')

  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop to close on click outside */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100]"
            onClick={onClose}
          />
          
          {/* Settings dropdown panel */}
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute top-20 left-6 z-[101] min-w-[200px]"
            style={{
              transformOrigin: 'top left',
              background: 'linear-gradient(180deg, rgba(38, 38, 38, 0.9) 0%, rgba(26, 26, 26, 0.95) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderRadius: '20px',
              boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.4), 0px 2px 8px rgba(0, 0, 0, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="py-2 px-2">
              {qualityOptions.map((option) => {
                const isSelected = selectedQuality === option.id
                
                return (
                  <button
                    key={option.id}
                    onClick={() => setSelectedQuality(option.id)}
                    className="w-full flex items-center justify-between text-right px-4 py-3 rounded-[12px] transition-all group"
                    style={{
                      background: isSelected ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    }}
                  >
                    {/* Label */}
                    <span 
                      className={`text-[15px] font-medium transition-colors ${isSelected ? 'text-white' : 'text-[#bfbfbf] group-hover:text-white'}`}
                      style={{ 
                        letterSpacing: '-0.1px',
                      }}
                    >
                      {option.label}
                    </span>

                    {/* Checkmark for selected item */}
                    {isSelected && (
                       <IconCheck className="w-5 h-5 text-white" strokeWidth={2.5} />
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
