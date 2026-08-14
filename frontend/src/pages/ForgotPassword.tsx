import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import WareSphereLogo from '../components/WareSphereLogo'
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react'

export default function ForgotPasswordPage(): JSX.Element {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')
    setDevResetUrl(null)

    try {
      const res = await api.post('/auth/forgot-password', { email })
      setMessage(res.data.message)
      if (res.data.dev_reset_url) {
        setDevResetUrl(res.data.dev_reset_url)
      }
    } catch {
      setError('Unable to process request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0B0F19] text-slate-100 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="w-full max-w-md p-8 rounded-3xl glass-panel border border-slate-800 shadow-2xl relative z-10 space-y-6">
        <div className="text-center flex flex-col items-center">
          <WareSphereLogo size="lg" showText={true} className="flex-col items-center text-center" />
        </div>

        <div className="space-y-1.5 text-center">
          <h1 className="text-xl font-black text-slate-100 font-display">Forgot Your Password?</h1>
          <p className="text-xs text-slate-400">
            Enter your registered WareSphere email address and we'll help you reset your password.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <CheckCircle2 size={16} />
              <span>{message}</span>
            </div>

            {devResetUrl && (
              <div className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-1.5 text-left">
                <span className="text-[10px] font-bold text-cyan-400 font-mono block">DEV MODE RESET LINK:</span>
                <a
                  href={devResetUrl}
                  className="text-xs text-cyan-300 underline font-mono break-all block hover:text-cyan-200"
                >
                  {devResetUrl}
                </a>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1 font-semibold">Registered Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3 text-slate-500" />
              <input
                type="email"
                required
                placeholder="name@company.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-600/20 disabled:opacity-50"
          >
            <span>{loading ? 'Sending Request...' : 'Send Reset Link'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="text-center pt-2">
          <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors">
            <ArrowLeft size={14} />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
