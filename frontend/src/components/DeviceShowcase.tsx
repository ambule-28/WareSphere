import React, { useState } from 'react'
import { Monitor, Laptop, Tablet, Smartphone, CheckCircle2, Layers } from 'lucide-react'

export default function DeviceShowcase(): JSX.Element {
  const [activeDevice, setActiveDevice] = useState<'desktop' | 'laptop' | 'tablet' | 'mobile'>('desktop')

  const devices = [
    {
      id: 'desktop',
      name: 'Desktop UltraWide (27")',
      desc: 'Complete Command Center layout with live zone maps, KPI sparklines, and active feed stream.',
      icon: Monitor,
      res: '2560 × 1440 px'
    },
    {
      id: 'laptop',
      name: 'Pro Laptop (16")',
      desc: 'Optimized dual-pane view for Kanban order management and stock health analysis.',
      icon: Laptop,
      res: '1920 × 1080 px'
    },
    {
      id: 'tablet',
      name: 'Warehouse Tablet (11")',
      desc: 'Touch-optimized multi-step receiving wizard and inventory cycle count audits.',
      icon: Tablet,
      res: '1194 × 834 px'
    },
    {
      id: 'mobile',
      name: 'Handheld Mobile (6.7")',
      desc: 'High-speed barcode camera scanner and hands-free voice command interface.',
      icon: Smartphone,
      res: '390 × 844 px'
    }
  ]

  return (
    <section className="space-y-6 pt-4">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-800/80 pb-4">
        <div>
          <span className="text-[11px] font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            RESPONSIVE ADAPTABILITY
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-100 font-display mt-0.5">
            Omnichannel Cross-Device Experience
          </h2>
        </div>
        <p className="text-xs text-slate-400 max-w-md">
          WareSphere adapts fluidly from ultra-wide control room displays to handheld warehouse floor scanners.
        </p>
      </div>

      {/* Device Selector Buttons */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl glass-panel border border-slate-800">
        {devices.map(d => {
          const Icon = d.icon
          const isSelected = activeDevice === d.id
          return (
            <button
              key={d.id}
              onClick={() => setActiveDevice(d.id as any)}
              className={`flex-1 min-w-[140px] p-3 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                isSelected
                  ? 'bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 shadow-glow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Icon size={18} className={isSelected ? 'text-cyan-400' : 'text-slate-500'} />
              <span>{d.name.split(' ')[0]}</span>
            </button>
          )
        })}
      </div>

      {/* Device Viewport Display Frame */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800/90 relative overflow-hidden bg-slate-950/60 space-y-4">
        {/* Top Control Bar of Frame */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs font-mono text-slate-400 ml-2 font-bold">
              WareSphere OS — {devices.find(d => d.id === activeDevice)?.name}
            </span>
          </div>

          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-500/30">
            Viewport: {devices.find(d => d.id === activeDevice)?.res}
          </span>
        </div>

        {/* Mockup Graphics & Layout Preview */}
        <div className="py-8 px-4 flex flex-col items-center justify-center text-center space-y-4 min-h-[220px]">
          <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 shadow-glow">
            {React.createElement(devices.find(d => d.id === activeDevice)!.icon, { size: 48 })}
          </div>

          <div className="max-w-xl space-y-1">
            <h3 className="font-bold text-base text-slate-100 font-display">
              {devices.find(d => d.id === activeDevice)?.name} Preview Mode
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {devices.find(d => d.id === activeDevice)?.desc}
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-bold font-mono">
            <CheckCircle2 size={14} />
            <span>Fluid CSS Flex/Grid Layout verified across breakpoints</span>
          </div>
        </div>
      </div>
    </section>
  )
}
