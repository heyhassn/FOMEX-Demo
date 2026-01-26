"use client"

import { IconChartBar } from "@tabler/icons-react"
import { Menu } from "bloom-menu"

import { MENU_HEIGHTS, TEAM_COLORS } from "@/lib/constants"
import { MATCH_STATS } from "@/data/match-stats"
import { AlAhlyLogo } from "@/components/alahly"
import { AlHilalLogo } from "@/components/alhilal"
import type { MenuProps } from "@/types"

export function StatsMenu({ isOpen, onOpenChange }: MenuProps): JSX.Element {
  return (
    <div className="relative">
      <Menu.Root direction="top" anchor="center" open={isOpen} onOpenChange={onOpenChange}>
        <Menu.Container
          className={`z-[100] overflow-hidden transition-colors ${
            isOpen
              ? 'bg-[#191e1c] border border-white/10'
              : 'bg-transparent'
          }`}
          menuRadius={16}
          buttonRadius={24}
          buttonSize={{ width: 44, height: 44 }}
          menuWidth={320}
          style={{
            marginBottom: isOpen ? '16px' : '0',
            transition: "margin-bottom 0.3s ease"
          }}
        >
          <div className="flex flex-col" style={{ height: isOpen ? MENU_HEIGHTS.stats : MENU_HEIGHTS.collapsed }}>
            <Menu.Trigger>
              <div className={`flex items-center justify-center w-11 h-11 text-white cursor-pointer transition-opacity duration-300 ${isOpen ? 'opacity-0 pointer-events-none' : ''}`}>
                <IconChartBar className="w-5 h-5" />
              </div>
            </Menu.Trigger>

            {isOpen && (
              <Menu.Content className="p-0">
                <div dir="rtl">
                  {/* Team Header */}
                  <div className="flex gap-[2px]">
                    {/* Home Team (Ahli) - Right in RTL, logo on far right */}
                    <div className="flex-1 flex items-center">
                      <div className="flex-1 h-[40px] bg-white flex items-center justify-start px-3">
                        <span className="text-black text-[14px] font-black">{TEAM_COLORS.home.name}</span>
                      </div>
                      <div className="w-[40px] h-[40px] bg-[#06ff76] flex items-center justify-center shrink-0">
                        <AlAhlyLogo className="w-6 h-6 [&_path]:fill-black" />
                      </div>
                    </div>

                    {/* Away Team (Hilal) - Left in RTL, logo on far left */}
                    <div className="flex-1 flex items-center">
                      <div className="flex-1 h-[40px] bg-black flex items-center justify-start px-3">
                        <span className="text-white text-[14px] font-black">{TEAM_COLORS.away.name}</span>
                      </div>
                      <div className="w-[40px] h-[40px] bg-[#06ff76] flex items-center justify-center shrink-0">
                        <AlHilalLogo className="w-6 h-6 [&_path]:fill-black" />
                      </div>
                    </div>
                  </div>

                  {/* Stats Content */}
                  <div className="overflow-y-auto hide-scrollbar">
                    {MATCH_STATS.map((stat) => {
                      const isPossession = stat.type === "possession"

                      return (
                        <div key={stat.label}>
                          {/* Divider Label */}
                          <div className="h-[24px] bg-[#191e1c] flex items-center justify-center">
                            <span className="text-[#eef2f7] text-[12px] font-medium">{stat.label}</span>
                          </div>

                          {/* Value Boxes */}
                          <div className="flex gap-[2px]">
                            {/* Home Value - Right in RTL */}
                            <div className="flex-1 bg-black py-3 flex items-center justify-center">
                              <span className="text-white font-bold text-[20px] tabular-nums">
                                {isPossession ? `%${stat.home}` : stat.home}
                              </span>
                            </div>

                            {/* Away Value - Left in RTL */}
                            <div className="flex-1 bg-black py-3 flex items-center justify-center">
                              <span className="text-white font-bold text-[20px] tabular-nums">
                                {isPossession ? `%${stat.away}` : stat.away}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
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
