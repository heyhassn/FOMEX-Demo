"use client"

import { useState } from "react"
import { IconSettings2, IconCheck } from "@tabler/icons-react"
import { Menu } from "bloom-menu"

import { MENU_HEIGHTS } from "@/lib/constants"
import { QUALITY_OPTIONS, DEFAULT_QUALITY } from "@/data/quality-options"
import type { MenuProps } from "@/types"

export function SettingsMenu({ isOpen, onOpenChange }: MenuProps): JSX.Element {
  const [selectedQuality, setSelectedQuality] = useState(DEFAULT_QUALITY)

  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container
          className={`z-[100] overflow-hidden transition-colors ${
            isOpen
              ? 'bg-[#1a1a1a] border border-white/10'
              : 'bg-transparent'
          }`}
          menuRadius={18}
          buttonRadius={24}
          buttonSize={{ width: 44, height: 44 }}
          menuWidth={200}
          style={{
            marginBottom: isOpen ? '16px' : '0',
            transition: "margin-bottom 0.3s ease"
          }}
        >
          <div className="flex flex-col" style={{ height: isOpen ? MENU_HEIGHTS.settings : MENU_HEIGHTS.collapsed }}>
            <Menu.Trigger>
              <div className="flex items-center justify-center w-11 h-11 text-white cursor-pointer">
                <IconSettings2 className="w-5 h-5" />
              </div>
            </Menu.Trigger>

            {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl" className="p-2 flex flex-col gap-[2px]">
                  {QUALITY_OPTIONS.map((option) => {
                    const isSelected = selectedQuality === option.id
                    return (
                      <Menu.Item
                        key={option.id}
                        onSelect={() => setSelectedQuality(option.id)}
                        closeOnSelect={false}
                        className="w-full flex items-center justify-between px-3 rounded-[15px] cursor-pointer outline-none transition-all"
                        style={{ height: 42 }}
                      >
                        {/* Text on Right (start in RTL) */}
                        <div className="flex items-center gap-2">
                          <span className={`text-[13px] font-bold tracking-[-0.1px] ${isSelected ? 'text-white' : 'text-[#bfbfbf]'}`}>
                            {option.label}
                          </span>
                        </div>
                        {/* Check icon on Left (end in RTL) */}
                        {isSelected && (
                          <IconCheck className="w-5 h-5 text-white" />
                        )}
                      </Menu.Item>
                    )
                  })}
                </div>
              </Menu.Content>
            )}
          </div>
        </Menu.Container>
      </Menu.Root>
    </div>
  )
}
