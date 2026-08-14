import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import WareSphereLogo from './WareSphereLogo'
import {
  LayoutDashboard,
  Boxes,
  Inbox,
  ShoppingBag,
  PackageCheck,
  Package,
  Truck,
  Building2,
  PackageSearch,
  Users,
  FileBarChart2,
  History,
  Bell,
  Sparkles,
  UserCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  Mic,
  QrCode
} from 'lucide-react'


interface NavGroup {
  title: string
  items: {
    label: string
    path: string
    icon: React.ElementType
    badge?: string
  }[]
}

const navGroups: NavGroup[] = [
  {
    title: 'OPERATIONS',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard },
      { label: 'Inventory', path: '/inventory', icon: Boxes },
      { label: 'Receiving', path: '/receiving', icon: Inbox, badge: 'New' },
      { label: 'Orders', path: '/orders', icon: ShoppingBag, badge: '6' },
      { label: 'Scan Center', path: '/scan', icon: QrCode },
      { label: 'Voice Commands', path: '/voice', icon: Mic },
      { label: 'Shipping', path: '/shipping', icon: Truck },
    ]
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { label: 'Reports', path: '/reports', icon: FileBarChart2 },
      { label: 'Audit Logs', path: '/audit-logs', icon: History },
      { label: 'AI Assistant', path: '/ai-assistant', icon: Sparkles },
    ]
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Products', path: '/products', icon: PackageSearch },
      { label: 'Sellers', path: '/sellers', icon: Users },
      { label: 'Warehouses', path: '/warehouses', icon: Building2 },
      { label: 'Users', path: '/users', icon: UserCheck },
      { label: 'Settings', path: '/settings', icon: Settings },
    ]
  }
]

interface SidebarProps {
  onOpenAI?: () => void
}

export default function Sidebar({ onOpenAI }: SidebarProps): JSX.Element {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <aside
      className={`relative flex flex-col h-screen border-r border-slate-800/60 transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-64'
      }`}
      style={{ backgroundColor: 'var(--bg-sidebar)' }}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/60">
        <Link to="/" className="flex items-center gap-3 overflow-hidden">
          <WareSphereLogo showText={!collapsed} size="md" />
        </Link>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>


      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navGroups.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {!collapsed && (
              <div className="px-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-2">
                {group.title}
              </div>
            )}
            {group.items.map(item => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              const isAI = item.path === '/ai-assistant'

              if (isAI && onOpenAI) {
                return (
                  <button
                    key={item.label}
                    onClick={onOpenAI}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                      collapsed ? 'justify-center' : ''
                    } text-slate-400 hover:text-cyan-300 hover:bg-cyan-950/30`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={20} className="text-cyan-400 group-hover:rotate-12 transition-transform" />
                    {!collapsed && <span>{item.label}</span>}
                    {!collapsed && (
                      <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                        AI
                      </span>
                    )}
                  </button>
                )
              }

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon
                    size={20}
                    className={isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}

                  {!collapsed && item.badge && (
                    <span className="ml-auto px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                      {item.badge}
                    </span>
                  )}

                  {/* Active Bar Indicator */}
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400 shadow-glow" />
                  )}
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-800/60 m-2 rounded-xl bg-slate-900/40 border border-slate-800/40">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">System Status</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              94% Operational
            </span>
          </div>
        </div>
      )}
    </aside>
  )
}
