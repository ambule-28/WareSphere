import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import WareSphereLogo from './WareSphereLogo'
import { Loader2 } from 'lucide-react'

export default function ProtectedRoute({ children }: { children: React.ReactNode }): JSX.Element {
  const { token, user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0F19] text-slate-100 space-y-4">
        <WareSphereLogo size="xl" showText={true} className="flex-col items-center text-center animate-pulse" />
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
          <Loader2 size={16} className="animate-spin" />
          <span>Authenticating WareSphere Session...</span>
        </div>
      </div>
    )
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
