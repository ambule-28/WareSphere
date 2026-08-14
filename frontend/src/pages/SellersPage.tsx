import React, { useEffect, useState } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import { Users, Search } from 'lucide-react'

interface Seller {
  id: number
  company_name: string
  contact_person?: string
  email?: string
  phone?: string
  status?: string
}

export default function SellersPage(): JSX.Element {
  const [sellers, setSellers] = useState<Seller[]>([])

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  useEffect(() => {
    api.get('/sellers/').then(r => setSellers(r.data)).catch(() => {})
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
              <Users size={24} className="text-cyan-400" />
              SELLER ACCOUNTS
            </h1>
            <p className="text-xs text-slate-400">Registered merchant accounts and fulfillment clients.</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-3 px-3">ID</th>
                    <th className="pb-3 px-3">Company Name</th>
                    <th className="pb-3 px-3">Contact Person</th>
                    <th className="pb-3 px-3">Email</th>
                    <th className="pb-3 px-3">Phone</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sellers.map(s => (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 mono-font text-slate-400">#{s.id}</td>
                      <td className="py-3 px-3 font-bold text-cyan-400">{s.company_name}</td>
                      <td className="py-3 px-3 text-slate-200">{s.contact_person || '—'}</td>
                      <td className="py-3 px-3 text-slate-300 mono-font">{s.email || '—'}</td>
                      <td className="py-3 px-3 text-slate-400">{s.phone || '—'}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Active Seller
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
