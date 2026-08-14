import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWarehouse } from '../context/WarehouseContext'
import { useTheme } from '../context/ThemeContext'
import {
  Search,
  LayoutDashboard,
  Boxes,
  Inbox,
  ShoppingBag,
  QrCode,
  Mic,
  FileBarChart2,
  Sparkles,
  Building2,
  Sun,
  Moon,
  Bell,
  Settings,
  ArrowRight
} from 'lucide-react'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
  onOpenAI: () => void
  onOpenNotifications: () => void
}

export default function CommandPalette({
  isOpen,
  onClose,
  onOpenAI,
  onOpenNotifications
}: CommandPaletteProps): JSX.Element | null {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const { warehouses, setSelectedWarehouseId } = useWarehouse()
  const { theme, setTheme, effectiveTheme } = useTheme()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isOpen) onClose()
        else {
          setQuery('')
          setSelectedIndex(0)
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const actions = [
    { label: 'Go to Dashboard', icon: LayoutDashboard, category: 'Navigation', action: () => navigate('/') },
    { label: 'Open Inventory', icon: Boxes, category: 'Navigation', action: () => navigate('/inventory') },
    { label: 'Receive Shipment', icon: Inbox, category: 'Operations', action: () => navigate('/receiving') },
    { label: 'Scan Barcode', icon: QrCode, category: 'Tools', action: () => navigate('/scan') },
    { label: 'Voice Commands', icon: Mic, category: 'Tools', action: () => navigate('/voice') },
    { label: 'View Orders', icon: ShoppingBag, category: 'Operations', action: () => navigate('/orders') },
    { label: 'View Reports', icon: FileBarChart2, category: 'Intelligence', action: () => navigate('/reports') },
    { label: 'Ask WareSphere AI', icon: Sparkles, category: 'Intelligence', action: () => { onClose(); onOpenAI(); } },
    { label: 'View Notifications', icon: Bell, category: 'Alerts', action: () => { onClose(); onOpenNotifications(); } },
    { label: 'Toggle Dark Mode', icon: effectiveTheme === 'dark' ? Sun : Moon, category: 'Preferences', action: () => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark') },
    { label: 'Switch to Reno Warehouse', icon: Building2, category: 'Warehouse', action: () => setSelectedWarehouseId(1) },
    { label: 'Switch to Columbus Warehouse', icon: Building2, category: 'Warehouse', action: () => setSelectedWarehouseId(2) },
    { label: 'Open Settings', icon: Settings, category: 'System', action: () => navigate('/settings') },
  ]

  const filtered = actions.filter(a =>
    a.label.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  )

  const handleSelect = (index: number) => {
    if (filtered[index]) {
      filtered[index].action()
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 gap-3">
          <Search size={20} className="text-cyan-400" />
          <input
            autoFocus
            type="text"
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
            placeholder="Search WareSphere commands, navigate, ask AI..."
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            onKeyDown={e => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIndex(prev => (prev + 1) % filtered.length)
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIndex(prev => (prev - 1 + filtered.length) % filtered.length)
              } else if (e.key === 'Enter') {
                e.preventDefault()
                handleSelect(selectedIndex)
              }
            }}
          />
          <kbd className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-800 text-slate-400 border border-slate-700">
            ESC
          </kbd>
        </div>

        {/* Action List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">No matching commands found.</div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const isSelected = idx === selectedIndex
              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={isSelected ? 'text-cyan-400' : 'text-slate-400'} />
                    <span>{item.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider">{item.category}</span>
                    {isSelected && <ArrowRight size={14} className="text-cyan-400" />}
                  </div>
                </button>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Use ↑ ↓ to navigate, Enter to select</span>
          <span className="font-mono text-cyan-400 font-bold">WareSphere Enterprise v2.0</span>
        </div>
      </div>
    </div>
  )
}
