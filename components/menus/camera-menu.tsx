"use client"

import { useState } from "react"
import { IconVideo, IconCheck } from "@tabler/icons-react"
import { Menu } from "bloom-menu"

import { MENU_HEIGHTS } from "@/lib/constants"
import { CAMERA_ANGLES } from "@/data/camera-angles"
import type { MenuProps } from "@/types"

export function CameraMenu({ isOpen, onOpenChange }: MenuProps): JSX.Element {
  const [selectedCamera, setSelectedCamera] = useState(1)

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container
          className={`z-[100] overflow-hidden transition-colors ${
            isOpen
              ? 'bg-[#1a1a1a] border border-white/10'
              : 'bg-transparent'
          }`}
          menuRadius={24}
          buttonRadius={24}
          buttonSize={{ width: 44, height: 44 }}
          menuWidth={300}
          style={{
            marginBottom: isOpen ? '16px' : '0',
            transition: "margin-bottom 0.3s ease"
          }}
        >
          <div className="flex flex-col" style={{ height: isOpen ? MENU_HEIGHTS.camera : MENU_HEIGHTS.collapsed }}>
            <Menu.Trigger>
              <div className={`flex items-center justify-center w-11 h-11 text-white cursor-pointer transition-opacity duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : ''}`}>
                <IconVideo className="w-5 h-5" />
              </div>
            </Menu.Trigger>

            {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <h3 className="text-white font-medium text-base">زوايا الكاميرا</h3>
                      </div>
                    </div>
                  </div>

                  {/* Camera Grid */}
                  <div className="px-5 pt-5 pb-0 grid grid-cols-2 gap-2.5">
                    {CAMERA_ANGLES.map((camera) => (
                      <Menu.Item
                        key={camera.id}
                        onSelect={() => setSelectedCamera(camera.id)}
                        closeOnSelect={false}
                        className={`relative aspect-video rounded-md overflow-hidden transition-all active:scale-95 cursor-pointer outline-none group ${
                          selectedCamera === camera.id
                            ? "ring-2 ring-white shadow-lg shadow-white/10"
                            : ""
                        }`}
                      >
                        {/* Background Image */}
                        <div className="absolute inset-0">
                          <img
                            src={camera.image}
                            alt={camera.name}
                            className="w-full h-full object-cover transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-black/20" />
                        </div>

                        {/* Gradient Overlay */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${
                          camera.id === 1 ? "from-emerald-600/30 via-transparent to-black/80" :
                          camera.id === 2 ? "from-blue-600/30 via-transparent to-black/80" :
                          camera.id === 3 ? "from-purple-600/30 via-transparent to-black/80" :
                          "from-orange-600/30 via-transparent to-black/80"
                        }`} />

                        {/* Selection indicator */}
                        {selectedCamera === camera.id && (
                          <div className="absolute top-2 left-2 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                            <IconCheck className="w-3 h-3 text-black" strokeWidth={3} />
                          </div>
                        )}

                        {/* Label */}
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
                          <p className="text-white text-xs font-bold leading-tight">{camera.name}</p>
                        </div>
                      </Menu.Item>
                    ))}
                  </div>
                </div>
              </Menu.Content>
            )}
          </div>
        </Menu.Container>
      </Menu.Root>
    </div>
  )
}
