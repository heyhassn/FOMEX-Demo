"use client"

import { useState } from "react"
import { IconMicrophone, IconCheck, IconChevronLeft } from "@tabler/icons-react"
import { Menu } from "bloom-menu"

import { MENU_HEIGHTS } from "@/lib/constants"
import { COMMENTATORS } from "@/data/commentators"
import { AudioBalanceSlider } from "@/components/audio-balance-slider"
import type { MenuProps } from "@/types"

export function AudioMenu({ isOpen, onOpenChange }: MenuProps): JSX.Element {
  const [activeCommentator, setActiveCommentator] = useState(1)
  const [audioBalance, setAudioBalance] = useState(50)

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
          <div className="flex flex-col" style={{ height: isOpen ? MENU_HEIGHTS.audio : MENU_HEIGHTS.collapsed }}>
            <Menu.Trigger>
              <div className={`flex items-center justify-center w-11 h-11 text-white cursor-pointer transition-opacity duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : ''}`}>
                <IconMicrophone className="w-5 h-5" />
              </div>
            </Menu.Trigger>

            {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Header */}
                  <div className="px-5 py-4 border-b border-white/5">
                    <h3 className="text-white font-medium text-base">التعليق</h3>
                  </div>

                  <div className="px-5 pt-5 pb-0 space-y-6">

                    {/* Commentator Selection using Menu.SubMenu */}
                    <div className="relative space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <label className="text-[#999999] text-xs font-bold">المعلــق</label>
                      </div>
                      <Menu.SubMenu id="commentators">
                        <Menu.SubMenuTrigger className="w-full">
                          {(isActive) => (
                            <div className="w-full flex items-center justify-between p-4 rounded-md transition-all bg-[rgba(128,128,128,0.1)] cursor-pointer">
                              <div className="flex items-center gap-3">
                                <div className="flex flex-col items-start gap-1">
                                  <span className="text-xs font-bold text-white">{COMMENTATORS.find(c => c.id === activeCommentator)?.name}</span>
                                </div>
                              </div>
                              <IconChevronLeft className={`w-5 h-5 text-[#666666] transition-transform ${isActive ? '-rotate-90' : ''}`} />
                            </div>
                          )}
                        </Menu.SubMenuTrigger>
                        <Menu.SubMenuContent className="absolute inset-0 bg-[#242424] z-[200] flex flex-col rounded-xl overflow-hidden justify-center box-border" dir="rtl">
                          <div className="space-y-0">
                            {COMMENTATORS.map(commentator => {
                              const isSelected = activeCommentator === commentator.id
                              return (
                                <Menu.Item
                                  key={commentator.id}
                                  onSelect={() => setActiveCommentator(commentator.id)}
                                  closeOnSelect={false}
                                  className="w-full flex items-center justify-between px-4 py-3 cursor-pointer outline-none"
                                >
                                  <div className="flex items-center gap-3">
                                    <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-[#666666]'}`}>
                                      {commentator.name}
                                    </span>
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] border ${
                                      isSelected
                                        ? 'bg-white text-black border-white'
                                        : 'bg-transparent text-[#666666] border-white/20'
                                    }`}>
                                      {commentator.lang}
                                    </span>
                                  </div>
                                  {isSelected && <IconCheck className="w-5 h-5 text-white" />}
                                </Menu.Item>
                              )
                            })}
                          </div>
                        </Menu.SubMenuContent>
                      </Menu.SubMenu>
                    </div>

                    {/* Audio Balance Slider */}
                    <div className="space-y-3 isolate">
                      <div className="flex items-center justify-between px-1">
                        <label className="text-[#999999] text-xs font-bold">توازن الصوت</label>
                      </div>

                      <div>
                        <AudioBalanceSlider
                          value={audioBalance}
                          onChange={setAudioBalance}
                          isRTL={true}
                        />
                      </div>
                    </div>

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
