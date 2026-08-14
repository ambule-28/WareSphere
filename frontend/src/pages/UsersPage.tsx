import React from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import { UserCheck } from 'lucide-react'

export default function UsersPage(): JSX.Element {
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = React.useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = React.useState(false)

  const usersList = [
    { id: 1, name: 'Ayush Sharma', email: 'admin@whitfield.test', role: 'super_admin', warehouse: 'All Warehouses' },
    { id: 2, name: 'Rahul Kumar', email: 'staff@whitfield.test', role: 'staff', warehouse: 'Reno Warehouse' },
    { id: 3, name: 'Dan Miller', email: 'dan@acme.com', role: 'manager', warehouse: 'Columbus Warehouse' }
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

        <main className="p-6 space-y-6 max-w-[1400px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
              <UserCheck size={24} className="text-cyan-400" />
              USER ACCESS & RBAC MANAGEMENT
            </h1>
            <p className="text-xs text-slate-400">Manage team user roles, permissions, and warehouse assignments.</p>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-3 px-3">ID</th>
                    <th className="pb-3 px-3">Full Name</th>
                    <th className="pb-3 px-3">Email Address</th>
                    <th className="pb-3 px-3">Assigned Role</th>
                    <th className="pb-3 px-3">Warehouse Scope</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {usersList.map(u => (
                    <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 mono-font text-slate-400">#{u.id}</td>
                      <td className="py-3 px-3 font-bold text-slate-200">{u.name}</td>
                      <td className="py-3 px-3 text-cyan-400 mono-font">{u.email}</td>
                      <td className="py-3 px-3 uppercase font-bold text-xs text-indigo-400">{u.role}</td>
                      <td className="py-3 px-3 text-slate-400">{u.warehouse}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Active User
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
