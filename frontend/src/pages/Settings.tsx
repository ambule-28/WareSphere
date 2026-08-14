import React, { useState, useEffect } from 'react'
import { useTheme, ThemeMode, AccentColor } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Palette,
  CheckCircle2,
  AlertCircle,
  User,
  Lock,
  Phone,
  Building2,
  KeyRound,
  ShieldCheck
} from 'lucide-react'

export default function SettingsPage(): JSX.Element {
  const { theme, setTheme, accent, setAccent } = useTheme()
  const { user, fetchCurrentUser, roleName } = useAuth()

  // Profile Form state
  const [fullName, setFullName] = useState(user?.full_name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [company, setCompany] = useState(user?.company || '')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')

  // Password Form state
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwdSaving, setPwdSaving] = useState(false)
  const [pwdMsg, setPwdMsg] = useState('')
  const [pwdErr, setPwdErr] = useState('')

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '')
      setPhone(user.phone || '')
      setCompany(user.company || '')
    }
  }, [user])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileMsg('')
    setProfileErr('')

    try {
      await api.put('/users/me', {
        full_name: fullName,
        phone,
        company
      })
      await fetchCurrentUser()
      setProfileMsg('Profile information updated successfully!')
      setTimeout(() => setProfileMsg(''), 4000)
    } catch (err: any) {
      setProfileErr(err.response?.data?.detail || 'Failed to update profile.')
    } finally {
      setProfileSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwdSaving(true)
    setPwdMsg('')
    setPwdErr('')

    if (newPassword !== confirmPassword) {
      setPwdErr('New passwords do not match.')
      setPwdSaving(false)
      return
    }

    try {
      const res = await api.post('/users/change-password', {
        old_password: oldPassword,
        new_password: newPassword
      })
      setPwdMsg(res.data.message || 'Password updated successfully.')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => setPwdMsg(''), 4000)
    } catch (err: any) {
      setPwdErr(err.response?.data?.detail || 'Failed to change password.')
    } finally {
      setPwdSaving(false)
    }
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

        <main className="p-6 space-y-6 max-w-[1000px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2 font-display">
              <Settings size={24} className="text-cyan-400" />
              Account Settings & Security
            </h1>
            <p className="text-xs text-slate-400">
              Manage your personal profile, security credentials, themes, and system preferences.
            </p>
          </div>

          {/* Theme & Appearance */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
            <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-3 flex items-center gap-2 font-display">
              <Palette size={18} className="text-cyan-400" />
              Appearance & Theme Customization
            </h3>

            {/* Theme Selector */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-300 block">Theme Mode</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'dark', label: 'Dark Mode', icon: Moon },
                  { id: 'light', label: 'Light Mode', icon: Sun },
                  { id: 'system', label: 'System Mode', icon: Monitor }
                ].map(t => {
                  const Icon = t.icon
                  const isSelected = theme === t.id
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id as ThemeMode)}
                      className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                        isSelected
                          ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300 shadow-glow'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={24} className={isSelected ? 'text-cyan-400' : 'text-slate-500'} />
                      <span className="text-xs font-bold font-display">{t.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Accent Selector */}
            <div className="space-y-3 pt-2">
              <label className="text-xs font-semibold text-slate-300 block">Accent Palette</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'cyan', label: 'Electric Cyan', bg: 'bg-cyan-500' },
                  { id: 'violet', label: 'Violet Glow', bg: 'bg-violet-500' },
                  { id: 'emerald', label: 'Emerald Mint', bg: 'bg-emerald-500' },
                  { id: 'amber', label: 'Amber Sun', bg: 'bg-amber-500' }
                ].map(a => {
                  const isSelected = accent === a.id
                  return (
                    <button
                      key={a.id}
                      onClick={() => setAccent(a.id as AccentColor)}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                        isSelected
                          ? 'bg-slate-800 border-cyan-500/50 text-slate-100 shadow-glow'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full ${a.bg}`} />
                      <span className="text-xs font-bold font-display">{a.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Profile Details Edit Form */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
            <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-3 flex items-center gap-2 font-display">
              <User size={18} className="text-cyan-400" />
              User Profile & Account Information
            </h3>

            {profileMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>{profileMsg}</span>
              </div>
            )}

            {profileErr && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{profileErr}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Email Address (Read-only)</label>
                  <input
                    type="text"
                    readOnly
                    value={user?.email || ''}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-400 mono-font cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 019-2834"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Company / Organization</label>
                  <input
                    type="text"
                    placeholder="WareSphere Operations"
                    value={company}
                    onChange={e => setCompany(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  <span>Assigned Role: <strong className="text-cyan-400 uppercase">{roleName}</strong></span>
                </div>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-lg shadow-cyan-600/20 disabled:opacity-50"
                >
                  {profileSaving ? 'Saving Profile...' : 'Update Profile Details'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Section */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
            <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-3 flex items-center gap-2 font-display">
              <KeyRound size={18} className="text-cyan-400" />
              Change Security Password
            </h3>

            {pwdMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>{pwdMsg}</span>
              </div>
            )}

            {pwdErr && (
              <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{pwdErr}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Current Password *</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={e => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">New Password *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Confirm New Password *</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {pwdSaving ? 'Changing Password...' : 'Update Security Password'}
                </button>
              </div>
            </form>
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
