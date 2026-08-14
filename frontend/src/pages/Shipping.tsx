import React from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Truck,
  PackageCheck,
  Package,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react'

export default function ShippingPage(): JSX.Element {
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = React.useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = React.useState(false)

  const pipelineStages = [
    { label: 'ORDER', count: 128, color: 'text-slate-400 bg-slate-900 border-slate-800' },
    { label: 'PICKED', count: 42, color: 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30' },
    { label: 'PACKED', count: 28, color: 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30' },
    { label: 'LABEL', count: 19, color: 'text-violet-400 bg-violet-950/40 border-violet-500/30' },
    { label: 'READY', count: 14, color: 'text-yellow-400 bg-yellow-950/40 border-yellow-500/30' },
    { label: 'PICKED UP', count: 9, color: 'text-amber-400 bg-amber-950/40 border-amber-500/30' },
    { label: 'SHIPPED', count: 342, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30' }
  ]

  const shipments = [
    { id: 'SH-2048', tracking: 'FEDEX-99210041', carrier: 'FedEx Express', destination: 'Austin, TX', status: 'Shipped Today', est: 'Tomorrow 2:00 PM' },
    { id: 'SH-2049', tracking: 'UPS-88310029', carrier: 'UPS Ground', destination: 'Chicago, IL', status: 'In Transit', est: 'Aug 16, 2026' },
    { id: 'SH-2050', tracking: 'DHL-44120912', carrier: 'DHL Express', destination: 'Miami, FL', status: 'Out for Delivery', est: 'Today 5:00 PM' }
  ]

  return (
    <div className="min-h-screen flex text-slate-100" style={{ backgroundColor: 'var(--bg-app)' }}>
      <Sidebar onOpenAI={() => setAiDrawerOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenAI={() => setAiDrawerOpen(true)}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
        />

        <main className="p-6 space-y-6 max-w-[1500px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
              <Truck size={24} className="text-cyan-400" />
              SHIPPING PIPELINE & CARRIER TRACKER
            </h1>
            <p className="text-xs text-slate-400">
              End-to-end outbound shipping pipeline visibility and carrier logistics dispatch.
            </p>
          </div>

          {/* Visual Pipeline Bar */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-4">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-wider">
              Outbound Dispatch Pipeline (Live Stages)
            </h3>

            <div className="flex items-center justify-between gap-2 overflow-x-auto">
              {pipelineStages.map((st, idx) => (
                <React.Fragment key={st.label}>
                  <div
                    className={`p-4 rounded-xl border flex-1 text-center min-w-[120px] ${st.color}`}
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-widest block opacity-75">
                      {st.label}
                    </span>
                    <span className="text-xl font-black mono-font mt-1 block">{st.count}</span>
                  </div>
                  {idx < pipelineStages.length - 1 && (
                    <ArrowRight size={16} className="text-slate-600 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Active Carrier Shipments Table */}
          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
            <h3 className="font-bold text-sm text-slate-100 uppercase">Active Dispatch List</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 px-3">Shipment ID</th>
                    <th className="pb-3 px-3">Tracking Number</th>
                    <th className="pb-3 px-3">Carrier</th>
                    <th className="pb-3 px-3">Destination</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 px-3">Est. Delivery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {shipments.map(s => (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-bold text-cyan-400 mono-font">{s.id}</td>
                      <td className="py-3 px-3 font-mono text-slate-300">{s.tracking}</td>
                      <td className="py-3 px-3 text-slate-200 font-semibold">{s.carrier}</td>
                      <td className="py-3 px-3 text-slate-400">{s.destination}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 mono-font">{s.est}</td>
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
