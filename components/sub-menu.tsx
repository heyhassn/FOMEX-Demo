import { Menu } from "bloom-menu"
import { IconChevronLeft } from "@tabler/icons-react"
import React from "react"

interface SubMenuProps {
  label: React.ReactNode
  icon?: React.ElementType
  children: React.ReactNode
  id: string
}

export function SubMenu({ label, icon: Icon, children, id }: SubMenuProps) {
  return (
    <Menu.SubMenu id={id}>
      <Menu.SubMenuTrigger className="w-full outline-none group cursor-pointer">
        {(isActive) => (
          <div className={`
            flex items-center justify-between p-3 rounded-lg transition-colors
            ${isActive ? 'bg-white/5 text-white' : 'hover:bg-white/5 text-[#999999] hover:text-white'}
          `}>
            <div className="flex items-center gap-3">
              {Icon && <Icon className="w-5 h-5" />}
              <span className="text-sm font-bold">{label}</span>
            </div>
            <IconChevronLeft className={`w-4 h-4 transition-transform ${isActive ? '-rotate-180' : ''}`} />
          </div>
        )}
      </Menu.SubMenuTrigger>
      
      <Menu.SubMenuContent className="min-w-[200px] bg-[#1a1a1a] border border-white/10 shadow-xl rounded-xl p-1 overflow-hidden">
        {children}
      </Menu.SubMenuContent>
    </Menu.SubMenu>
  )
}
