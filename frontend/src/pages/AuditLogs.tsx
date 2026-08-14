import React, { useEffect, useState } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  History,
  Search,
  Filter,
  User,
  Building2,
  Calendar,
  Tag,
  ArrowRight
} from 'lucide-react'

interface AuditItem {
  id: number
  user: string
  action: string
  entity: string
  entity_id: string
  old_value?: string
  new_value?: string
  warehouse: string
  created_at: string
}

export default function AuditLogsPage(): JSX.Element {
  const [logs, setLogs] = useState<AuditItem[]>([])
  const [userFilter, setUserFilter] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [loading, setLoading] = useState(true)

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  const fetchLogs = async () => {
    try {
      const res = await api.get('/audit/')
      setLogs(res.data)
    } catch {
      setLogs([
        { id: 1, user: 'Rahul Kumar', action: 'Received Inventory', entity: 'Product', entity_id: 'SKU WH-1001', old_value: '200', new_value: '250', warehouse: 'Reno Warehouse', created_at: '2026-08-13 10:42 AM' },
        { id: 2, user: 'Sarah Connor', action: 'Order Packed', entity: 'Order', entity_id: 'WF-2048', old_value: 'picking', new_value: 'packed', warehouse: 'Reno Warehouse', created_at: '2026-08-13 10:38 AM' },
        { id: 3, user: 'Super Admin', action: 'Shipment Created', entity: 'Shipment', entity_id: 'SH-1920', old_value: 'pending', new_value: 'created', warehouse: 'Columbus Warehouse', created_at: '2026-08-13 10:31 AM' },
        { id: 4, user: 'Rahul Kumar', action: 'Inventory Adjusted', entity: 'Inventory', entity_id: 'SKU WH-1012', old_value: '15', new_value: '12', warehouse: 'Reno Warehouse', created_at: '2026-08-13 10:25 AM' },
        { id: 5, user: 'System', action: 'Low Stock Alert Triggered', entity: 'Inventory', entity_id: 'SKU WH-1004', old_value: '10', new_value: '7', warehouse: 'Reno Warehouse', created_at: '2026-08-13 10:18 AM' }
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const filtered = logs.filter(l => {
    const matchesUser = userFilter === '' || l.user.toLowerCase().includes(userFilter.toLowerCase())
    const matchesAction = actionFilter === '' || l.action.toLowerCase().includes(actionFilter.toLowerCase())
    return matchesUser && matchesAction
  })

  return (
    <div className="min-h-screen flex text-slate-100" style={{ backgroundColor: 'var(--bg-app)' }}>
      <Sidebar onOpenAI={() => setAiDrawerOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenAI={() => setAiDrawerOpen(true)}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
        />

        <main className="p-6 space-y-6 max-w-[1400px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
              <History size={24} className="text-cyan-400" />
              AUDIT LOG VISUALIZATION & COMPLIANCE
            </h1>
            <p className="text-xs text-slate-400">
              Complete state change history across inventory, orders, shipments, and system actions.
            </p>
          </div>

          {/* Filters Bar */}
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <User size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by user..."
                  className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                  value={userFilter}
                  onChange={e => setUserFilter(e.target.value)}
                />
              </div>

              <div className="relative">
                <Tag size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by action..."
                  className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                  value={actionFilter}
                  onChange={e => setActionFilter(e.target.value)}
                />
              </div>
            </div>

            <span className="text-xs text-slate-400">Showing {filtered.length} audit records</span>
          </div>

          {/* Timeline Stream */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
            <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-6">
              {filtered.map(l => (
                <div key={l.id} className="relative group">
                  <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-cyan-400 border-4 border-slate-950 shadow-glow" />

                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 card-hover space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100">{l.user}</span>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                          {l.action}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 mono-font">{l.created_at}</span>
                    </div>

                    <p className="text-xs text-slate-300">
                      Entity: <strong className="text-slate-100">{l.entity}</strong> (#{l.entity_id})
                    </p>

                    {(l.old_value || l.new_value) && (
                      <div className="flex items-center gap-2 text-xs bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 font-mono text-[11px]">
                        <span className="text-rose-400 line-through">{l.old_value || 'None'}</span>
                        <ArrowRight size={12} className="text-slate-500" />
                        <span className="text-emerald-400 font-bold">{l.new_value}</span>
                      </div>
                    )}

                    <div className="text-[10px] text-slate-500 pt-1 flex items-center gap-2">
                      <Building2 size={12} />
                      <span>{l.warehouse}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onOpenAI={() => setAiDrawerOpen(true)}
        onOpenNotifications={() => setNotifDrawerOpen(true)}
      />
      <AIAssistantDrawer isOpen={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
      <NotificationDrawer isOpen={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </div>
  )
}
