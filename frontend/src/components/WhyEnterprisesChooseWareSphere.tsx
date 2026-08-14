import React, { useState } from 'react'
import {
  Eye,
  Building2,
  Sparkles,
  TrendingUp,
  Zap,
  Inbox,
  QrCode,
  Mic,
  ShieldCheck,
  History,
  Bell,
  BarChart3,
  Cpu,
  Bot,
  CheckCircle2,
  X
} from 'lucide-react'

interface FeatureItem {
  id: string
  title: string
  desc: string
  detail: string
  icon: React.ElementType
  badge: string
}

const enterpriseFeatures: FeatureItem[] = [
  {
    id: 'inventory-visibility',
    title: 'Real-Time Inventory Visibility',
    desc: 'Instant tracking of available, reserved, and quarantine stock across all facility racks and bins.',
    detail: 'WareSphere syncs stock movements live across every warehouse zone, ensuring zero discrepancies between warehouse floor counts and order management systems.',
    icon: Eye,
    badge: 'Real-Time'
  },
  {
    id: 'multi-warehouse',
    title: 'Multi-Warehouse Management',
    desc: 'Centralized command center supporting facility switching for global distribution networks.',
    detail: 'Seamlessly toggle between facility locations (e.g. Reno, Columbus) with scoped KPIs, localized zone maps, and inter-warehouse inventory transfers.',
    icon: Building2,
    badge: 'Multi-Site'
  },
  {
    id: 'ai-intelligence',
    title: 'AI-Powered Warehouse Intelligence',
    desc: 'Natural language database assistant for instant stock queries and automated optimization.',
    detail: 'WareSphere Intelligence processes human language queries, aggregates live SQL data safely, and recommends stock replenishment strategies without raw SQL risk.',
    icon: Sparkles,
    badge: 'AI Engine'
  },
  {
    id: 'predictive-insights',
    title: 'Predictive Inventory Insights',
    desc: 'Depletion forecasting and automatic reorder thresholds to prevent stockout bottlenecks.',
    detail: 'Algorithms project stock exhaustion windows based on historical fulfillment velocity, notifying managers before SKUs dip below safety stock levels.',
    icon: TrendingUp,
    badge: 'Predictive'
  },
  {
    id: 'order-fulfillment',
    title: 'Faster Order Fulfillment',
    desc: '8-stage Kanban board tracking orders from pending queue to final carrier pick up.',
    detail: 'Accelerate order processing velocity by enforcing stage transitions (Pending -> Confirmed -> Reserved -> Picking -> Packed -> Label -> Ready -> Shipped).',
    icon: Zap,
    badge: 'High Speed'
  },
  {
    id: 'smart-receiving-shipping',
    title: 'Smart Receiving and Shipping',
    desc: 'Multi-step receiving wizard and carrier pipeline with duplicate shipment safeguards.',
    detail: 'Systematic 8-step inbound receiving checks vendor tickets, quantity counts, and damage quarantine before updating live stock totals.',
    icon: Inbox,
    badge: 'Inbound/Outbound'
  },
  {
    id: 'barcode-scanning',
    title: 'Barcode Scanning Center',
    desc: 'Camera scanning, handheld hardware scanner integration, and manual UPC lookup.',
    detail: 'Support high-speed warehouse floor scanning with instant visual and audio feedback, quick stock reservation, picking, and count adjustments.',
    icon: QrCode,
    badge: 'Scan Engine'
  },
  {
    id: 'voice-operations',
    title: 'Voice-Based Operations',
    desc: 'Hands-free voice command interface powered by native Web Speech API recognition.',
    detail: 'Staff can issue voice commands ("Show SKU WH-1001", "Open receiving", "How much stock in Reno") with safety confirmation modals for destructive edits.',
    icon: Mic,
    badge: 'Hands-Free'
  },
  {
    id: 'rbac',
    title: 'Role-Based Access Control',
    desc: 'Granular user permission scoping for Super Admin, Manager, Staff, and Viewer roles.',
    detail: 'Ensure complete security by enforcing API-level and UI-level permission boundaries across inventory edits, receiving submission, and system settings.',
    icon: ShieldCheck,
    badge: 'Enterprise Security'
  },
  {
    id: 'audit-logs',
    title: 'Secure Audit Logs',
    desc: 'Comprehensive activity event timeline recording every stock change, user, and timestamp.',
    detail: 'Every single quantity adjustment, shipment creation, or status change is captured with before/after state diffs for regulatory audit compliance.',
    icon: History,
    badge: 'Compliance'
  },
  {
    id: 'real-time-alerts',
    title: 'Smart Real-Time Alerts',
    desc: 'Categorized alert system for critical low stock, delayed shipments, and task queues.',
    detail: 'Instant alert dispatching categorizes issues into Critical (Red), Warning (Amber), Attention (Yellow), and Info (Blue) with direct page navigation links.',
    icon: Bell,
    badge: 'Active Alerts'
  },
  {
    id: 'analytics',
    title: 'Data-Driven Analytics',
    desc: 'Interactive Recharts visualizations and executive CSV report generation.',
    detail: 'Filter operations data by time horizon (Today, 7D, 30D, 90D) and export executive CSV reports for inventory balance, fulfillment velocity, and seller performance.',
    icon: BarChart3,
    badge: 'Executive'
  },
  {
    id: 'scalable-architecture',
    title: 'Scalable Architecture',
    desc: 'FastAPI + SQLAlchemy + React 18 modular structure built for high-concurrency workloads.',
    detail: 'Designed with clean decoupled service layers, TanStack data patterns, debounced queries, and Vite bundler optimizations for rapid response times.',
    icon: Cpu,
    badge: 'High Performance'
  },
  {
    id: 'task-automation',
    title: 'Repetitive Task Automation',
    desc: 'Automated status updating, auto-syncing feeds, and intelligent background triggers.',
    detail: 'Eliminate manual data re-entry with automatic stage calculations, background polling, and automated stock reservation workflows.',
    icon: Bot,
    badge: 'Automation'
  }
]

export default function WhyEnterprisesChooseWareSphere(): JSX.Element {
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null)

  return (
    <section className="space-y-6 pt-4">
      {/* Section Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <span className="text-[11px] font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            ENTERPRISE CAPABILITIES
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-100 font-display mt-0.5">
            Why Enterprises Choose WareSphere for Warehouse Management
          </h2>
        </div>
        <p className="text-xs text-slate-400 max-w-md">
          Built for mission-critical logistics, high-throughput fulfillment, and complete operational governance.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {enterpriseFeatures.map(feat => {
          const Icon = feat.icon
          return (
            <div
              key={feat.id}
              onClick={() => setSelectedFeature(feat)}
              className="p-5 rounded-2xl glass-panel border border-slate-800/90 card-hover cursor-pointer space-y-3 flex flex-col justify-between group relative overflow-hidden"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 group-hover:scale-110 transition-transform">
                    <Icon size={20} />
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-100 font-display group-hover:text-cyan-300 transition-colors">
                  {feat.title}
                </h3>

                <p className="text-xs text-slate-400 leading-snug">{feat.desc}</p>
              </div>

              <div className="pt-2 flex items-center text-[11px] font-bold text-cyan-400 opacity-80 group-hover:opacity-100 transition-opacity">
                <span>Explore Technical Specs →</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Feature Detail Modal */}
      {selectedFeature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-500/40">
                  <selectedFeature.icon size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-cyan-400 uppercase font-mono">
                    {selectedFeature.badge}
                  </span>
                  <h3 className="font-extrabold text-lg text-slate-100 font-display">
                    {selectedFeature.title}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setSelectedFeature(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              {selectedFeature.detail}
            </p>

            <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
              <CheckCircle2 size={16} />
              <span>Fully integrated and production-ready in WareSphere WMS</span>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedFeature(null)}
                className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-md shadow-cyan-600/20"
              >
                Close Specification
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
