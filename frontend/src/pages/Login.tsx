import React, { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme, ThemeMode } from '../context/ThemeContext'
import api from '../api'
import WareSphereLogo from '../components/WareSphereLogo'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  Boxes,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Truck,
  Inbox,
  QrCode,
  PackageSearch,
  PackageCheck,
  Building2,
  Sun,
  Moon,
  Monitor,
  Activity,
  Layers,
  BarChart3,
  Bot,
  Mic,
  Smartphone,
  Laptop,
  Tablet,
  Check,
  ChevronRight,
  TrendingUp,
  Cpu,
  Globe,
  ArrowUpRight
} from 'lucide-react'

const activityStream = [
  '● SKU WH-1004 received in Reno Storage A (250 units)',
  '● Order #WF-2048 packed at Packing Station 4',
  '● Shipment #SH-1021 dispatched via FedEx Express',
  '● Inventory count synced for 1,240 SKUs across facilities',
  '● Voice Command: "Show low stock SKUs" executed by Staff',
  '● New PO #PO-8840 confirmed from Acme Tech Supplies'
]

export default function LoginPage(): JSX.Element {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, token, user } = useAuth()
  const { theme, setTheme, effectiveTheme } = useTheme()

  // Redirect if already logged in on page mount
  useEffect(() => {
    if (token && user) {
      navigate('/', { replace: true })
    }
  }, [token, user, navigate])

  const [email, setEmail] = useState('superadmin@waresphere.com')
  const [password, setPassword] = useState('password')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Ticker Index State
  const [tickerIdx, setTickerIdx] = useState(0)
  const [activeDevice, setActiveDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIdx(prev => (prev + 1) % activityStream.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  const from = (location.state as any)?.from?.pathname || '/'

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('username', email)
      formData.append('password', password)

      const res = await api.post('/auth/token', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })

      if (res.data.access_token) {
        await login(res.data.access_token)
        navigate(from, { replace: true })
      }
    } catch (err: any) {
      if (err.response?.data?.detail) {
        setError(err.response.data.detail)
      } else {
        setError('Unable to connect to WareSphere auth server. Please check your network connection.')
      }
    } finally {
      setLoading(false)
    }
  }

  const demoAccounts = [
    { label: 'Super Admin', email: 'superadmin@waresphere.com', role: 'super_admin', color: 'border-cyan-500/40 text-cyan-400 bg-cyan-950/40' },
    { label: 'Manager', email: 'manager@waresphere.com', role: 'manager', color: 'border-violet-500/40 text-violet-400 bg-violet-950/40' },
    { label: 'Staff', email: 'staff@waresphere.com', role: 'staff', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/40' },
    { label: 'Viewer', email: 'viewer@waresphere.com', role: 'viewer', color: 'border-amber-500/40 text-amber-400 bg-amber-950/40' }
  ]

  const workflowSteps = [
    { step: '01', title: 'Receive', desc: 'Multi-step inbound wizard & vendor ticket audit', icon: Inbox },
    { step: '02', title: 'Scan', desc: 'High-speed barcode camera scanner & UPC lookup', icon: QrCode },
    { step: '03', title: 'Store', desc: 'Bin placement & zone capacity optimization', icon: Boxes },
    { step: '04', title: 'Pick', desc: 'Priority pick paths & voice-assisted navigation', icon: PackageSearch },
    { step: '05', title: 'Pack', desc: 'Station verification & shipping label printing', icon: PackageCheck },
    { step: '06', title: 'Ship', desc: 'Carrier integration & real-time dispatch tracking', icon: Truck }
  ]

  const featureCards = [
    { title: 'Smart Inventory', desc: 'Real-time inventory visibility across global warehouses.', icon: Boxes, badge: 'Live Data' },
    { title: 'AI Intelligence', desc: 'Actionable insights and natural language query processing.', icon: Bot, badge: 'AI Engine' },
    { title: 'Smart Scanning', desc: 'Fast barcode-based receiving and picking operations.', icon: QrCode, badge: 'High Speed' },
    { title: 'Voice Operations', desc: 'Hands-free warehouse commands with Web Speech API.', icon: Mic, badge: 'Hands-Free' },
    { title: 'Predictive Analytics', desc: 'Forecast demand and prevent stockout bottlenecks.', icon: TrendingUp, badge: 'Predictive' },
    { title: 'Fulfillment Control', desc: '8-stage Kanban tracking from receiving to shipping.', icon: Truck, badge: 'Pipeline' },
    { title: 'Enterprise Security', desc: 'RBAC, JWT authentication, and complete audit logs.', icon: ShieldCheck, badge: 'Compliance' },
    { title: 'Multi-Warehouse', desc: 'Manage Reno, Columbus, and future global hubs.', icon: Building2, badge: 'Multi-Site' }
  ]

  return (
    <div className="min-h-screen text-slate-100 selection:bg-cyan-500 selection:text-slate-950" style={{ backgroundColor: 'var(--bg-app)' }}>
      {/* Top Enterprise Header Bar */}
      <header className="h-16 border-b border-slate-800/80 px-6 sm:px-12 flex items-center justify-between sticky top-0 bg-slate-950/90 backdrop-blur-md z-40">
        <WareSphereLogo size="md" showText={true} />

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-400 font-display">
          <a href="#features" className="hover:text-cyan-400 transition-colors">Why WareSphere</a>
          <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">How It Works</a>
          <a href="#devices" className="hover:text-cyan-400 transition-colors">Cross-Device</a>
          <a href="#enterprise" className="hover:text-cyan-400 transition-colors">Enterprise</a>
        </nav>

        {/* Right Controls: Theme Switcher & Dashboard Trigger */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            {[
              { id: 'dark', icon: Moon, title: 'Dark' },
              { id: 'light', icon: Sun, title: 'Light' },
              { id: 'system', icon: Monitor, title: 'System' }
            ].map(t => {
              const Icon = t.icon
              const isSelected = theme === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id as ThemeMode)}
                  className={`p-1.5 rounded-lg text-xs transition-all ${
                    isSelected ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/30' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={`${t.title} Mode`}
                >
                  <Icon size={14} />
                </button>
              )
            })}
          </div>

          <a
            href="#auth-panel"
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold transition-all shadow-md shadow-cyan-600/20 font-display flex items-center gap-1.5"
          >
            <span>Sign In</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </header>

      {/* Main Split-Screen Welcome & Login Section */}
      <section id="auth-panel" className="relative min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row border-b border-slate-800/80">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        {/* LEFT / MAIN VISUAL AREA (Cinematic Logistics Scene) */}
        <div className="w-full lg:w-3/5 p-6 sm:p-12 flex flex-col justify-between relative border-r border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-900/90 to-cyan-950/40 overflow-hidden">
          {/* Live Indicator Pill */}
          <div className="flex flex-wrap items-center justify-between gap-4 z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/40 text-cyan-400 text-xs font-extrabold uppercase tracking-widest font-mono shadow-glow">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              LIVE WAREHOUSE OPERATIONS
            </div>

            {/* Live Activity Ticker Stream */}
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-300">
              <Activity size={14} className="text-emerald-400 animate-pulse" />
              <span className="truncate max-w-xs">{activityStream[tickerIdx]}</span>
            </div>
          </div>

          {/* Center Graphic & Floating UI Cards */}
          <div className="my-auto py-8 z-10 space-y-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-[11px] font-extrabold uppercase tracking-widest font-mono">
                <Sparkles size={13} className="text-indigo-400" />
                ENTERPRISE LOGISTICS CONTROL OS v2.0
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-slate-100 font-display tracking-tight leading-tight">
                Intelligent Warehousing.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-violet-400">
                  Complete Operational Control.
                </span>
              </h1>

              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Unified fulfillment infrastructure combining real-time inventory tracking, AI predictive recommendations, hands-free voice operations, and barcode scanning.
              </p>
            </div>

            {/* Floating Live UI Metrics Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl glass-panel border border-cyan-500/30 space-y-1 transform hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold font-mono">
                  <span>AVAILABLE STOCK</span>
                  <Boxes size={16} className="text-cyan-400" />
                </div>
                <div className="text-2xl font-black text-slate-100 font-mono">21,451</div>
                <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 font-mono">
                  <ArrowUpRight size={12} />
                  <span>98% Optimal Ratio</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl glass-panel border border-emerald-500/30 space-y-1 transform hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold font-mono">
                  <span>SHIPPED TODAY</span>
                  <Truck size={16} className="text-emerald-400" />
                </div>
                <div className="text-2xl font-black text-slate-100 font-mono">342</div>
                <div className="text-[10px] text-emerald-400 font-bold font-mono">
                  +18.5% vs yesterday
                </div>
              </div>

              <div className="p-4 rounded-2xl glass-panel border border-violet-500/30 space-y-1 transform hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold font-mono">
                  <span>HEALTH SCORE</span>
                  <Activity size={16} className="text-violet-400" />
                </div>
                <div className="text-2xl font-black text-slate-100 font-mono">98%</div>
                <div className="text-[10px] text-violet-400 font-bold font-mono">
                  ● Healthy Operations
                </div>
              </div>

              <div className="p-4 rounded-2xl glass-panel border border-indigo-500/30 space-y-1 transform hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold font-mono">
                  <span>ACTIVE SITES</span>
                  <Building2 size={16} className="text-indigo-400" />
                </div>
                <div className="text-2xl font-black text-slate-100 font-mono">2 Facilities</div>
                <div className="text-[10px] text-indigo-300 font-bold font-mono">
                  Reno & Columbus
                </div>
              </div>

              <div className="p-4 rounded-2xl glass-panel border border-amber-500/30 space-y-1 transform hover:-translate-y-1 transition-transform col-span-2 sm:col-span-2">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold font-mono">
                  <span>LOW STOCK ALERTS</span>
                  <Zap size={16} className="text-amber-400" />
                </div>
                <div className="text-2xl font-black text-slate-100 font-mono">14 SKUs Requiring Reorder</div>
                <div className="text-[10px] text-amber-400 font-bold font-mono">
                  Auto replenishment recommendations generated
                </div>
              </div>
            </div>

            {/* Visual Logistics Workflow Pipeline Bar */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[10px] font-extrabold tracking-widest text-cyan-400 uppercase font-mono block">
                END-TO-END FULFILLMENT PIPELINE
              </span>
              <div className="flex items-center justify-between text-xs font-bold font-display text-slate-300 overflow-x-auto gap-2 pb-1">
                {[
                  { title: 'RECEIVE', icon: Inbox },
                  { title: 'SCAN', icon: QrCode },
                  { title: 'STORE', icon: Boxes },
                  { title: 'PICK', icon: PackageSearch },
                  { title: 'PACK', icon: PackageCheck },
                  { title: 'SHIP', icon: Truck }
                ].map((st, idx) => {
                  const Icon = st.icon
                  return (
                    <React.Fragment key={st.title}>
                      <div className="flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-lg bg-slate-900 border border-slate-800">
                        <Icon size={14} className="text-cyan-400" />
                        <span>{st.title}</span>
                      </div>
                      {idx < 5 && <ChevronRight size={14} className="text-slate-600 shrink-0" />}
                    </React.Fragment>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="z-10 text-xs text-slate-500 font-mono flex items-center justify-between">
            <span>© 2026 WareSphere WMS Inc.</span>
            <span className="text-cyan-400 font-bold">Enterprise Edition v2.0</span>
          </div>
        </div>

        {/* RIGHT AUTHENTICATION PANEL */}
        <div className="w-full lg:w-2/5 p-6 sm:p-12 flex items-center justify-center relative bg-slate-950">
          <div className="w-full max-w-md space-y-6 my-auto">
            <div className="text-center flex flex-col items-center">
              <WareSphereLogo size="xl" showText={true} className="flex-col items-center text-center" />
            </div>

            <div className="space-y-1 text-center">
              <h2 className="text-2xl font-black text-slate-100 font-display">Welcome Back</h2>
              <p className="text-xs text-slate-400">Take complete control of your warehouse operations.</p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <AlertCircle size={16} className="shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1 font-semibold">Work Email Address</label>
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

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-400 font-semibold">Password</label>
                  <Link to="/forgot-password" className="text-xs text-cyan-400 hover:underline font-semibold">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-800 text-cyan-500 focus:ring-0"
                  />
                  <span>Remember this browser</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-600/20 disabled:opacity-50 font-display"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to WareSphere'}</span>
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Quick Dev Account Switcher Chips */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block font-mono">
                Continue as Demo User:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map(acc => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email)
                      setPassword('password')
                    }}
                    className={`p-2 rounded-xl text-left border text-[11px] font-bold transition-all ${acc.color}`}
                  >
                    <div className="truncate">{acc.label}</div>
                    <div className="text-[9px] opacity-75 font-mono truncate">{acc.email}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="text-center text-xs text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-cyan-400 font-bold hover:underline">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: EVERYTHING YOUR WAREHOUSE NEEDS (8 Capability Cards) */}
      <section id="features" className="py-16 px-6 sm:px-12 border-b border-slate-800/80 max-w-[1400px] mx-auto space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            ENTERPRISE LOGISTICS MATRIX
          </span>
          <h2 className="text-3xl font-black text-slate-100 font-display">
            Everything Your Warehouse Needs
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Purpose-built tools designed for high-throughput distribution hubs, multi-site control, and precision inventory governance.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featureCards.map((feat, idx) => {
            const Icon = feat.icon
            return (
              <div key={idx} className="p-6 rounded-2xl glass-panel border border-slate-800 card-hover space-y-3 flex flex-col justify-between group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 group-hover:scale-110 transition-transform">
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

                <div className="pt-2 flex items-center gap-1 text-[11px] font-bold text-cyan-400">
                  <span>Explore Capabilities</span>
                  <ChevronRight size={14} />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* SECTION 3: HOW WARESPHERE WORKS (Interactive Horizontal Timeline) */}
      <section id="how-it-works" className="py-16 px-6 sm:px-12 border-b border-slate-800/80 max-w-[1400px] mx-auto space-y-10">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            FULFILLMENT TIMELINE
          </span>
          <h2 className="text-3xl font-black text-slate-100 font-display">
            How WareSphere Works
          </h2>
          <p className="text-xs text-slate-400">
            Systematic 6-stage logistics pipeline ensuring complete accuracy from inbound dock to outbound freight dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {workflowSteps.map((ws, idx) => {
            const Icon = ws.icon
            return (
              <div key={ws.step} className="p-5 rounded-2xl glass-panel border border-slate-800/80 space-y-3 relative group">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-cyan-400 font-mono opacity-80">{ws.step}</span>
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 group-hover:text-cyan-400 transition-colors">
                    <Icon size={18} />
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-100 font-display">{ws.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">{ws.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* SECTION 4: YOUR WAREHOUSE ANYWHERE (Device Showcase) */}
      <section id="devices" className="py-16 px-6 sm:px-12 border-b border-slate-800/80 max-w-[1400px] mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            OMNICHANNEL ACCESSIBILITY
          </span>
          <h2 className="text-3xl font-black text-slate-100 font-display">
            Your Warehouse. Anywhere.
          </h2>
          <p className="text-xs text-slate-400">
            Manage inventory, orders, and warehouse operations seamlessly across desktop, tablet, and mobile devices.
          </p>
        </div>

        {/* Device Mode Switcher */}
        <div className="flex items-center justify-center gap-2">
          {[
            { id: 'desktop', label: 'Desktop UltraWide', icon: Laptop, view: 'Warehouse Command Center' },
            { id: 'tablet', label: 'Warehouse Tablet', icon: Tablet, view: 'Inventory & Receiving Touch' },
            { id: 'mobile', label: 'Mobile Scanner', icon: Smartphone, view: 'Barcode & Voice Commands' }
          ].map(d => {
            const Icon = d.icon
            const isSelected = activeDevice === d.id
            return (
              <button
                key={d.id}
                onClick={() => setActiveDevice(d.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold font-display flex items-center gap-2 transition-all ${
                  isSelected
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40 shadow-glow'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon size={16} />
                <span>{d.label}</span>
              </button>
            )
          })}
        </div>

        {/* Viewport Frame */}
        <div className="p-8 rounded-3xl glass-panel border border-slate-800 text-center space-y-4 max-w-3xl mx-auto bg-slate-950/80">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
            </div>
            <span className="text-xs font-mono text-cyan-400">
              WareSphere OS — {activeDevice.toUpperCase()} VIEWPORT
            </span>
          </div>

          <div className="py-6 space-y-2">
            <h3 className="font-bold text-lg text-slate-100 font-display">
              {activeDevice === 'desktop' && 'Full Operations Command Center'}
              {activeDevice === 'tablet' && 'Inbound Receiving & Stock Cycle Audits'}
              {activeDevice === 'mobile' && 'High-Speed Barcode Camera Scanner & Voice Engine'}
            </h3>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Fluid CSS grid layout automatically optimizes component density and touch targets based on screen form factor.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5: BUILT FOR MODERN FULFILLMENT TEAMS (Trust Grid) */}
      <section id="enterprise" className="py-16 px-6 sm:px-12 border-b border-slate-800/80 max-w-[1400px] mx-auto space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-extrabold tracking-widest text-cyan-400 uppercase font-mono">
            ENTERPRISE COMPLIANCE
          </span>
          <h2 className="text-3xl font-black text-slate-100 font-display">
            Built for Modern Fulfillment Teams
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            'Multi-Warehouse',
            'Real-Time Data',
            'Role-Based Access',
            'AI Intelligence',
            'Audit Ready',
            'Scalable Architecture'
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center space-y-1">
              <CheckCircle2 size={18} className="text-emerald-400 mx-auto" />
              <span className="text-xs font-bold text-slate-200 font-display block">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ENTERPRISE FOOTER */}
      <footer className="py-12 px-6 sm:px-12 max-w-[1400px] mx-auto text-xs text-slate-400 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-800 pb-8">
          <div className="space-y-2">
            <WareSphereLogo size="md" showText={true} />
            <p className="text-slate-400 max-w-sm">
              Intelligent Warehousing. Complete Control across global distribution networks.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div className="space-y-2">
              <span className="font-bold text-slate-200 font-mono text-[11px] uppercase">OPERATIONS</span>
              <ul className="space-y-1 text-slate-400">
                <li><Link to="/inventory" className="hover:text-cyan-400">Inventory</Link></li>
                <li><Link to="/receiving" className="hover:text-cyan-400">Receiving</Link></li>
                <li><Link to="/orders" className="hover:text-cyan-400">Orders</Link></li>
                <li><Link to="/shipping" className="hover:text-cyan-400">Shipping</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-200 font-mono text-[11px] uppercase">PLATFORM</span>
              <ul className="space-y-1 text-slate-400">
                <li><Link to="/" className="hover:text-cyan-400">Dashboard</Link></li>
                <li><Link to="/reports" className="hover:text-cyan-400">Reports</Link></li>
                <li><Link to="/audit-logs" className="hover:text-cyan-400">Audit Logs</Link></li>
                <li><Link to="/settings" className="hover:text-cyan-400">Settings</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-200 font-mono text-[11px] uppercase">LEGAL</span>
              <ul className="space-y-1 text-slate-400">
                <li><a href="#privacy" className="hover:text-cyan-400">Privacy Policy</a></li>
                <li><a href="#terms" className="hover:text-cyan-400">Terms of Service</a></li>
                <li><a href="#security" className="hover:text-cyan-400">Security Specs</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px]">
          <span>© 2026 WareSphere WMS Inc. All Enterprise Rights Reserved.</span>
          <span className="text-cyan-400 font-bold">Warehouse Intelligence OS</span>
        </div>
      </footer>
    </div>
  )
}
