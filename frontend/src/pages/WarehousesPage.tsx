import React, { useEffect, useState } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import { Building2 } from 'lucide-react'

interface Warehouse {
  id: number
  name: string
  address?: string
  city?: string
  state?: string
}

export default function WarehousesPage(): JSX.Element {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  useEffect(() => {
    api.get('/warehouses/').then(r => setWarehouses(r.data)).catch(() => {})
  }, [])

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
              <Building2 size={24} className="text-cyan-400" />
              LOGISTICS FACILITIES
            </h1>
            <p className="text-xs text-slate-400">Whitfield Fulfillment active warehouse centers.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {warehouses.map(w => (
              <div key={w.id} className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h3 className="font-extrabold text-lg text-slate-100">{w.name}</h3>
                    <p className="text-xs text-slate-400">{w.address}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Active Facility
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-slate-950/60">
                    <span className="text-slate-500 block">Zones</span>
                    <span className="font-bold text-slate-200">6 Zones</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60">
                    <span className="text-slate-500 block">Utilization</span>
                    <span className="font-bold text-cyan-400">
                      {w.name.includes('Reno') ? '82%' : '68%'}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/60">
                    <span className="text-slate-500 block">Capacity</span>
                    <span className="font-bold text-slate-200">
                      {w.name.includes('Reno') ? '15,000' : '12,000'} units
                    </span>
                  </div>
                </div>
              </div>
            ))}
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
