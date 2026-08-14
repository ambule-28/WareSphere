import React, { useState } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  FileBarChart2,
  Download,
  Filter,
  Calendar,
  Building2,
  Users,
  CheckCircle2
} from 'lucide-react'

export default function ReportsPage(): JSX.Element {
  const [selectedReport, setSelectedReport] = useState('inventory')
  const [exportSuccess, setExportSuccess] = useState(false)

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  const reportsList = [
    { id: 'inventory', name: 'Inventory Balance & Valuation', desc: 'SKU counts, available stock, reserved stock, damaged quarantine units' },
    { id: 'orders', name: 'Order Fulfillment & Velocity', desc: 'Order cycle times, fulfillment stage throughput, pending queues' },
    { id: 'receiving', name: 'Inbound Receiving & Accuracy', desc: 'Vendor receiving receipts, ticket reconciliation, damage rates' },
    { id: 'shipping', name: 'Carrier & Shipping Efficiency', desc: 'Outbound dispatch volume, carrier SLA performance, shipping lead times' },
    { id: 'seller', name: 'Seller Performance Metrics', desc: 'Top inventory sellers, order volume breakdown per seller' },
    { id: 'warehouse', name: 'Warehouse Utilization & Density', desc: 'Zone occupancy rates, storage density comparison (Reno vs Columbus)' }
  ]

  const handleExportCSV = () => {
    // Generate sample CSV content and trigger download
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Report,Metric,Value,Date\n" +
      `${selectedReport.toUpperCase()},Total Volume,12340,2026-08-13\n` +
      `${selectedReport.toUpperCase()},Available Stock,9876,2026-08-13\n` +
      `${selectedReport.toUpperCase()},Reserved,1234,2026-08-13\n`

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `whitfield_wms_${selectedReport}_report.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setExportSuccess(true)
    setTimeout(() => setExportSuccess(false), 3000)
  }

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
                <FileBarChart2 size={24} className="text-cyan-400" />
                ANALYTICS & EXECUTIVE REPORTING
              </h1>
              <p className="text-xs text-slate-400">
                Generate and export detailed warehouse operations & seller performance reports.
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-cyan-600/20"
            >
              <Download size={16} />
              <span>Export CSV Report</span>
            </button>
          </div>

          {exportSuccess && (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 size={16} />
              <span>✓ Report successfully exported to CSV!</span>
            </div>
          )}

          {/* Report Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {reportsList.map(rep => (
              <div
                key={rep.id}
                onClick={() => setSelectedReport(rep.id)}
                className={`p-5 rounded-2xl glass-panel border cursor-pointer transition-all card-hover ${
                  selectedReport === rep.id
                    ? 'bg-cyan-950/50 border-cyan-500/50 text-cyan-300 shadow-glow'
                    : 'border-slate-800 text-slate-300'
                }`}
              >
                <h3 className="font-extrabold text-sm text-slate-100 mb-1">{rep.name}</h3>
                <p className="text-xs text-slate-400 leading-snug">{rep.desc}</p>
              </div>
            ))}
          </div>

          {/* Active Report Preview Panel */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-slate-100 uppercase">
                Active Report Preview: <span className="text-cyan-400">{selectedReport}</span>
              </h3>
              <span className="text-xs text-slate-400">Date Range: Last 30 Days</span>
            </div>

            <div className="p-6 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-3 font-mono">
              <p>WHITFIELD FULFILLMENT WMS — GENERATED REPORT SUMMARY</p>
              <p>--------------------------------------------------</p>
              <p>Facility: All Facilities (Reno Warehouse + Columbus Warehouse)</p>
              <p>Metrics Computed: 12,340 Total Stock | 9,876 Available | 1,234 Reserved | 45 Damaged</p>
              <p>Average Fulfillment Speed: 4.2 hours per order</p>
              <p>System Accuracy Rating: 99.8% Cycle Count Audit Match</p>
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
