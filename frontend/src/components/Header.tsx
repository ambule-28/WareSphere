import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useWarehouse } from '../context/WarehouseContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import {
  Building2,
  Search,
  Bell,
  Sparkles,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  Globe,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  MapPin
} from 'lucide-react'

interface HeaderProps {
  onOpenCommandPalette: () => void
  onOpenAI: () => void
  onOpenNotifications: () => void
  unreadNotifCount?: number
}

export default function Header({
  onOpenCommandPalette,
  onOpenAI,
  onOpenNotifications,
  unreadNotifCount = 3
}: HeaderProps): JSX.Element {
  const navigate = useNavigate()
  const { warehouses, selectedWarehouseId, setSelectedWarehouseId, selectedWarehouseName } = useWarehouse()
  const { theme, setTheme, accent, setAccent, effectiveTheme } = useTheme()
  const { user, logout, switchAccount, roleName } = useAuth()

  const [whDropdown, setWhDropdown] = useState(false)
  const [profileDropdown, setProfileDropdown] = useState(false)
  const [accentDropdown, setAccentDropdown] = useState(false)

  // Refs for click outside detection
  const whRef = useRef<HTMLDivElement>(null)
  const accentRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdown(false)
      }
      if (whRef.current && !whRef.current.contains(e.target as Node)) {
        setWhDropdown(false)
      }
      if (accentRef.current && !accentRef.current.contains(e.target as Node)) {
        setAccentDropdown(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileDropdown(false)
        setWhDropdown(false)
        setAccentDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleLogout = () => {
    setProfileDropdown(false)
    logout()
    navigate('/login', { replace: true })
  }

  const handleSwitchAccount = () => {
    setProfileDropdown(false)
    switchAccount()
  }

  return (
    <header className="h-16 border-b border-slate-800/60 px-6 flex items-center justify-between sticky top-0 bg-slate-950/80 backdrop-blur-md z-30">
      {/* Left: Warehouse Selector */}
      <div className="flex items-center gap-4">
        <div className="relative" ref={whRef}>
          <button
            onClick={() => setWhDropdown(!whDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-sm font-medium text-slate-200 hover:border-slate-700 transition-colors"
          >
            <Globe size={16} className="text-cyan-400" />
            <span>{selectedWarehouseName}</span>
            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform duration-200 ${whDropdown ? 'rotate-180 text-cyan-400' : ''}`}
            />
          </button>

          {whDropdown && (
            <div className="absolute left-0 mt-2 w-56 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                onClick={() => {
                  setSelectedWarehouseId(0)
                  setWhDropdown(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                  selectedWarehouseId === 0
                    ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>🌎 All Warehouses</span>
                {selectedWarehouseId === 0 && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
              </button>
              <div className="my-1 border-t border-slate-800" />
              {warehouses.map(w => (
                <button
                  key={w.id}
                  onClick={() => {
                    setSelectedWarehouseId(w.id)
                    setWhDropdown(false)
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedWarehouseId === w.id
                      ? 'bg-cyan-950/50 text-cyan-400 border border-cyan-500/30'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-slate-400" />
                    <span>{w.name}</span>
                  </div>
                  {selectedWarehouseId === w.id && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Center: Global Search Command Palette Button */}
      <div className="flex-1 max-w-md mx-6">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-4 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 text-sm text-slate-400 hover:border-slate-700 hover:text-slate-300 transition-all group shadow-inner"
        >
          <div className="flex items-center gap-2.5">
            <Search size={16} className="text-slate-400 group-hover:text-cyan-400 transition-colors" />
            <span>Search WareSphere WMS...</span>
          </div>
          <kbd className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-800 text-slate-300 border border-slate-700 mono-font">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
          title="Smart Alerts & Notifications"
        >
          <Bell size={18} />
          {unreadNotifCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-slate-950 animate-pulse">
              {unreadNotifCount}
            </span>
          )}
        </button>

        {/* AI Assistant Button */}
        <button
          onClick={onOpenAI}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600/20 to-indigo-600/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-600/30 transition-all font-semibold text-xs shadow-sm shadow-cyan-500/10"
        >
          <Sparkles size={16} className="text-cyan-400 animate-spin-slow" />
          <span>✨ AI</span>
        </button>

        {/* Accent Color Switcher */}
        <div className="relative" ref={accentRef}>
          <button
            onClick={() => setAccentDropdown(!accentDropdown)}
            className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
            title="Choose Accent Palette"
          >
            <Palette size={18} className="text-cyan-400" />
          </button>

          {accentDropdown && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase px-2 mb-2">
                Accent Theme
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['cyan', 'violet', 'emerald', 'amber'] as const).map(acc => (
                  <button
                    key={acc}
                    onClick={() => {
                      setAccent(acc)
                      setAccentDropdown(false)
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 capitalize transition-colors ${
                      accent === acc ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:bg-slate-800/60'
                    }`}
                  >
                    <span
                      className={`w-3 h-3 rounded-full ${
                        acc === 'cyan'
                          ? 'bg-cyan-400'
                          : acc === 'violet'
                          ? 'bg-violet-400'
                          : acc === 'emerald'
                          ? 'bg-emerald-400'
                          : 'bg-amber-400'
                      }`}
                    />
                    {acc}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
          title={`Switch Theme (Current: ${theme})`}
        >
          {effectiveTheme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-indigo-400" />}
        </button>

        {/* User Profile Area & Dropdown */}
        <div className="relative border-l border-slate-800 pl-3 ml-1" ref={profileRef}>
          <button
            onClick={() => setProfileDropdown(!profileDropdown)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-900/80 transition-all border border-transparent hover:border-slate-800 select-none cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-xs shadow-md shadow-cyan-500/20 shrink-0 font-display">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
            </div>

            <div className="flex flex-col text-left hidden sm:flex">
              <span className="text-xs font-bold text-slate-100 leading-tight font-display">
                {user?.full_name || 'Ayush Ambule'}
              </span>
              <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider font-mono">
                {roleName}
              </span>
            </div>

            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform duration-200 ${
                profileDropdown ? 'rotate-180 text-cyan-400' : ''
              }`}
            />
          </button>

          {profileDropdown && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl p-2 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150 space-y-1">
              {/* User Header Metadata */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white font-black text-sm shadow-md font-display shrink-0">
                    {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-slate-100 font-display truncate">
                      {user?.full_name || 'Ayush Ambule'}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate mono-font">
                      {user?.email || 'superadmin@waresphere.com'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px]">
                  <div className="flex items-center gap-1 text-cyan-400 font-bold font-mono">
                    <ShieldCheck size={13} />
                    <span className="uppercase">{roleName}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400 font-semibold">
                    <MapPin size={12} className="text-slate-500" />
                    <span>{selectedWarehouseName}</span>
                  </div>
                </div>
              </div>

              {/* Navigation Options */}
              <div className="py-1 space-y-0.5">
                <Link
                  to="/settings"
                  onClick={() => setProfileDropdown(false)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors"
                >
                  <User size={15} className="text-cyan-400" />
                  <span>My User Profile</span>
                </Link>

                <Link
                  to="/settings"
                  onClick={() => setProfileDropdown(false)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors"
                >
                  <Settings size={15} className="text-indigo-400" />
                  <span>System & Security Settings</span>
                </Link>
              </div>

              <div className="border-t border-slate-800/80 pt-1 space-y-0.5">
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-400 hover:bg-amber-950/30 flex items-center gap-2.5 transition-colors"
                >
                  <RefreshCw size={15} />
                  <span>Switch Account</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/30 flex items-center gap-2.5 transition-colors"
                >
                  <LogOut size={15} />
                  <span>Sign Out / Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
