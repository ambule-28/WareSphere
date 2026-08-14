import React, { useEffect, useState } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import { PackageSearch, Search, Tag } from 'lucide-react'

interface Product {
  id: number
  sku: string
  upc: string
  name: string
  category?: string
  size?: string
  color?: string
  gender?: string
  price: number
  status: string
}

export default function ProductsPage(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  useEffect(() => {
    api.get('/products/').then(r => setProducts(r.data)).catch(() => {})
  }, [])

  const filtered = products.filter(
    p =>
      search === '' ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(search.toLowerCase())) ||
      (p.size && p.size.toLowerCase().includes(search.toLowerCase())) ||
      (p.color && p.color.toLowerCase().includes(search.toLowerCase()))
  )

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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2 font-display">
                <PackageSearch size={24} className="text-cyan-400" />
                CLOTHING & FASHION VARIANT CATALOG
              </h1>
              <p className="text-xs text-slate-400">Master product dictionary tracking apparel lines, sizes, colors, and variant SKUs.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search products by SKU, Variant, Size, Color, or Category..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <span className="text-xs text-slate-400 font-mono">Total Variant SKUs: {filtered.length}</span>
          </div>

          <div className="p-5 rounded-2xl glass-panel border border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-mono">
                    <th className="pb-3 px-3">Variant SKU</th>
                    <th className="pb-3 px-3">UPC Barcode</th>
                    <th className="pb-3 px-3">Product Name</th>
                    <th className="pb-3 px-3">Category</th>
                    <th className="pb-3 px-3">Size</th>
                    <th className="pb-3 px-3">Color</th>
                    <th className="pb-3 px-3">Gender</th>
                    <th className="pb-3 px-3">MSRP</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filtered.map(p => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-bold text-cyan-400 mono-font">{p.sku}</td>
                      <td className="py-3 px-3 font-mono text-slate-400">{p.upc}</td>
                      <td className="py-3 px-3 font-semibold text-slate-100 font-display">{p.name}</td>
                      <td className="py-3 px-3 text-slate-300">{p.category || 'Apparel'}</td>
                      <td className="py-3 px-3 font-bold text-slate-100 mono-font">{p.size || 'M'}</td>
                      <td className="py-3 px-3 text-slate-300">{p.color || 'Black'}</td>
                      <td className="py-3 px-3 text-slate-400">{p.gender || 'Unisex'}</td>
                      <td className="py-3 px-3 font-bold text-emerald-400 mono-font">${p.price.toFixed(2)}</td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          Active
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
