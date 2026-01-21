"use client"

import { Menu, Search, Bell, User } from "lucide-react"

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between px-4 md:px-6">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="p-2 text-white hover:bg-neutral-800 rounded-full transition-colors"
          aria-label="Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        {/* Logo */}
        <div className="flex items-center gap-1">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor">
              <path d="M10 8l6 4-6 4V8z" />
            </svg>
          </div>
          <span className="text-white font-semibold text-lg hidden sm:block">VideoTube</span>
        </div>
      </div>

      {/* Center search - hidden on mobile */}
      <div className="hidden md:flex flex-1 max-w-xl mx-8">
        <div className="flex w-full">
          <input
            type="text"
            placeholder="Search"
            className="flex-1 h-10 px-4 bg-neutral-800 border border-neutral-700 rounded-l-full text-white placeholder-neutral-400 focus:outline-none focus:border-blue-500"
          />
          <button
            type="button"
            className="px-6 h-10 bg-neutral-700 border border-l-0 border-neutral-700 rounded-r-full hover:bg-neutral-600 transition-colors"
            aria-label="Search"
          >
            <Search className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="p-2 text-white hover:bg-neutral-800 rounded-full transition-colors md:hidden"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="p-2 text-white hover:bg-neutral-800 rounded-full transition-colors hidden sm:block"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
        </button>
        <button
          type="button"
          className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-medium text-sm ml-2"
          aria-label="Account"
        >
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  )
}
