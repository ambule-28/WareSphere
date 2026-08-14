import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import {
  Bell,
  X,
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle2,
  CheckCheck,
  ExternalLink,
  Filter
} from 'lucide-react'

interface NotificationItem {
  id: number
  title: string
  message: string
  category: 'critical' | 'warning' | 'attention' | 'info' | 'success'
  link?: string
  read: boolean
  created_at?: string
}

interface NotificationDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function NotificationDrawer({ isOpen, onClose }: NotificationDrawerProps): JSX.Element | null {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [filter, setFilter] = useState<string>('all')

  const fetchNotifs = async () => {
    try {
      const res = await api.get('/notifications/')
      setNotifications(res.data)
    } catch {
      setNotifications([
        {
          id: 1,
          title: 'Critical Low Stock',
          message: 'SKU WH-1004 has only 7 units remaining in Reno Warehouse.',
          category: 'critical',
          link: '/inventory',
          read: false
        },
        {
          id: 2,
          title: 'Shipment Delayed',
          message: 'Shipment #SH-2048 from Acme Tech is delayed by 2 hours.',
          category: 'warning',
          link: '/shipping',
          read: false
        },
        {
          id: 3,
          title: 'Pending Receiving Tasks',
          message: '8 receiving tasks are pending review in Columbus Warehouse.',
          category: 'attention',
          link: '/receiving',
          read: false
        },
        {
          id: 4,
          title: 'Inventory Sync Completed',
          message: 'Quarterly inventory cycle count posted for Reno.',
          category: 'success',
          link: '/audit-logs',
          read: true
        }
      ])
    }
  }

  useEffect(() => {
    if (isOpen) fetchNotifs()
  }, [isOpen])

  if (!isOpen) return null

  const markRead = async (id: number) => {
    try {
      await api.post(`/notifications/${id}/read`)
      setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
    } catch {
      setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)))
    }
  }

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all')
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }
  }

  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.category === filter)

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'critical':
        return { icon: AlertOctagon, color: 'text-rose-400 bg-rose-950/60 border-rose-500/30' }
      case 'warning':
        return { icon: AlertTriangle, color: 'text-amber-400 bg-amber-950/60 border-amber-500/30' }
      case 'attention':
        return { icon: AlertTriangle, color: 'text-yellow-400 bg-yellow-950/60 border-yellow-500/30' }
      case 'success':
        return { icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30' }
      default:
        return { icon: Info, color: 'text-cyan-400 bg-cyan-950/60 border-cyan-500/30' }
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-600 flex items-center justify-center text-white shadow-md">
            <Bell size={18} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100">Smart Operations Alerts</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Real-time notification hub</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllRead}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-colors"
            title="Mark All Read"
          >
            <CheckCheck size={14} className="text-cyan-400" />
            <span>Read All</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="p-3 border-b border-slate-800/60 bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto">
        <Filter size={14} className="text-slate-500 shrink-0 ml-1" />
        {['all', 'critical', 'warning', 'attention', 'info', 'success'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize whitespace-nowrap transition-colors ${filter === cat
              ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
              : 'text-slate-400 hover:bg-slate-800'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Notification Items */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">No alerts found in this category.</div>
        ) : (
          filtered.map(item => {
            const { icon: Icon, color } = getCategoryBadge(item.category)
            return (
              <div
                key={item.id}
                onClick={() => markRead(item.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative group ${item.read
                  ? 'bg-slate-900/40 border-slate-800/60 opacity-70'
                  : 'bg-slate-800/80 border-slate-700/80 shadow-md'
                  }`}
              >
                {!item.read && (
                  <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                )}

                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg border ${color} shrink-0`}>
                    <Icon size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-100">{item.title}</h4>
                      <span className="text-[10px] text-slate-500 capitalize">{item.category}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-snug">{item.message}</p>

                    {item.link && (
                      <Link
                        to={item.link}
                        onClick={onClose}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-400 hover:underline mt-2"
                      >
                        <span>View Details</span>
                        <ExternalLink size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
