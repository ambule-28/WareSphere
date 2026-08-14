import React from 'react'

interface WareSphereLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  className?: string
}

export default function WareSphereLogo({
  size = 'md',
  showText = true,
  className = ''
}: WareSphereLogoProps): JSX.Element {
  const iconSizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-xl'
  }

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-2xl'
  }

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* 3D Isometric WareSphere Globe Mark */}
      <div className={`relative ${iconSizes[size]} shrink-0 flex items-center justify-center`}>
        {/* Glow halo */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-violet-600 blur-md opacity-60 animate-pulse-slow" />

        {/* Main Logo Container */}
        <div className="relative w-full h-full rounded-2xl bg-slate-950 border border-cyan-500/40 flex items-center justify-center overflow-hidden shadow-xl shadow-cyan-500/20">
          {/* Subtle latitude grid lines */}
          <svg
            className="absolute inset-0 w-full h-full opacity-40"
            viewBox="0 0 100 100"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="50" cy="50" r="42" stroke="url(#cyanGrad)" strokeWidth="3" />
            <ellipse cx="50" cy="50" rx="42" ry="20" stroke="url(#cyanGrad)" strokeWidth="2" strokeDasharray="4 2" />
            <ellipse cx="50" cy="50" rx="20" ry="42" stroke="url(#cyanGrad)" strokeWidth="2" strokeDasharray="4 2" />

            <defs>
              <linearGradient id="cyanGrad" x1="0" y1="0" x2="100" y2="100">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="50%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#8B5CF6" />
              </linearGradient>
            </defs>
          </svg>

          {/* Central 'W' Sphere Core */}
          <span className="relative z-10 font-black tracking-tighter font-display text-transparent bg-clip-text bg-gradient-to-tr from-cyan-400 via-slate-100 to-indigo-300">
            WS
          </span>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-black tracking-tight font-display text-slate-100 leading-none ${textSizes[size]}`}>
            Ware<span className="text-cyan-400">Sphere</span>
          </span>
          <span className="text-[10px] font-extrabold tracking-widest text-cyan-400 uppercase font-mono mt-0.5">
            WMS Enterprise
          </span>
        </div>
      )}
    </div>
  )
}
