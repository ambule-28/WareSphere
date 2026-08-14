import React, { useEffect, useState } from 'react'
import api from '../api'
import { useWarehouse } from '../context/WarehouseContext'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Boxes,
  Search,
  RefreshCw,
  MapPin,
  Plus,
  X,
  CheckCircle2,
  PackagePlus,
  AlertCircle
} from 'lucide-react'

interface InvItem {
  id: number
  product_id: number
  warehouse_id: number
  bin_location?: string
  reorder_level?: number
  total_qty: number
  available_qty: number
  reserved_qty?: number
  damaged_qty?: number
  product?: {
    sku: string
    name: string
    category: string
    size?: string
    color?: string
    gender?: string
    price?: number
    min_threshold?: number
  }
}

interface Product {
  id: number
  sku: string
  name: string
  seller_id?: number
}

interface Warehouse {
  id: number
  name: string
}

export default function InventoryPage(): JSX.Element {
  const { selectedWarehouseId } = useWarehouse()
  const [inventory, setInventory] = useState<InvItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  // Drawer states
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  // Add Stock Modal State
  const [addStockModalOpen, setAddStockModalOpen] = useState(false)
  const [productsList, setProductsList] = useState<Product[]>([])
  const [warehousesList, setWarehousesList] = useState<Warehouse[]>([])
  
  const [selectedProductId, setSelectedProductId] = useState<number>(0)
  const [targetWarehouseId, setTargetWarehouseId] = useState<number>(0)
  const [addQty, setAddQty] = useState<number>(100)
  const [damagedQty, setDamagedQty] = useState<number>(9)
  const [submittingStock, setSubmittingStock] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const fetchInventory = async () => {
    try {
      const res = await api.get('/inventory/')
      setInventory(res.data)
    } catch {
      setInventory([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()

    const handleInvUpdate = () => fetchInventory()
    window.addEventListener('inventory:updated', handleInvUpdate)
    return () => window.removeEventListener('inventory:updated', handleInvUpdate)
  }, [selectedWarehouseId])

  useEffect(() => {
    api.get('/products/').then(res => {
      setProductsList(res.data)
      if (res.data.length > 0) setSelectedProductId(res.data[0].id)
    }).catch(() => {})

    api.get('/warehouses/').then(res => {
      setWarehousesList(res.data)
      if (res.data.length > 0) setTargetWarehouseId(res.data[0].id)
    }).catch(() => {})
  }, [])

  const handleAddStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submittingStock) return

    setErrorMsg('')
    setSuccessMsg('')

    // Validation checks
    if (!selectedProductId || selectedProductId <= 0) {
      setErrorMsg('Please select a valid product variant.')
      return
    }
    if (!targetWarehouseId || targetWarehouseId <= 0) {
      setErrorMsg('Please select a valid warehouse facility.')
      return
    }
    if (addQty <= 0) {
      setErrorMsg('Received quantity must be greater than zero.')
      return
    }
    if (damagedQty < 0) {
      setErrorMsg('Damaged quantity cannot be negative.')
      return
    }
    if (damagedQty > addQty) {
      setErrorMsg(`Damaged quantity (${damagedQty}) cannot exceed total received quantity (${addQty}).`)
      return
    }

    setSubmittingStock(true)

    try {
      const payload = {
        tracking_number: `QUICK-ADD-${Date.now()}`,
        ticket_number: `MANUAL-${Math.floor(Math.random() * 9000 + 1000)}`,
        warehouse_id: Number(targetWarehouseId),
        items: [
          {
            product_id: Number(selectedProductId),
            qty: Number(addQty),
            damaged: Number(damagedQty)
          }
        ]
      }

      const res = await api.post('/inventory/receive', payload)
      const msg = res.data.message || `${addQty} units received successfully — ${addQty - damagedQty} good, ${damagedQty} damaged.`
      
      setSuccessMsg(msg)
      await fetchInventory()
      window.dispatchEvent(new Event('inventory:updated'))

      setTimeout(() => {
        setSuccessMsg('')
        setAddStockModalOpen(false)
      }, 2000)
    } catch (err: any) {
      let errMsg = 'Failed to add stock. Please check inputs.'
      if (err.response?.data?.detail) {
        if (typeof err.response.data.detail === 'string') {
          errMsg = err.response.data.detail
        } else if (Array.isArray(err.response.data.detail)) {
          errMsg = err.response.data.detail.map((e: any) => e.msg || e.detail).join(', ')
        }
      }
      setErrorMsg(errMsg)
    } finally {
      setSubmittingStock(false)
    }
  }

  const filtered = inventory.filter(item => {
    const matchesWh = selectedWarehouseId === 0 || item.warehouse_id === selectedWarehouseId
    const matchesSearch =
      search === '' ||
      (item.product?.sku && item.product.sku.toLowerCase().includes(search.toLowerCase())) ||
      (item.product?.name && item.product.name.toLowerCase().includes(search.toLowerCase())) ||
      (item.product?.category && item.product.category.toLowerCase().includes(search.toLowerCase())) ||
      (item.product?.size && item.product.size.toLowerCase().includes(search.toLowerCase())) ||
      (item.product?.color && item.product.color.toLowerCase().includes(search.toLowerCase()))
    return matchesWh && matchesSearch
  })

  return (
    <div className="min-h-screen flex text-slate-100" style={{ backgroundColor: 'var(--bg-app)' }}>
      <Sidebar onOpenAI={() => setAiDrawerOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenAI={() => setAiDrawerOpen(true)}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
        />

        <main className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2 font-display">
                <Boxes size={24} className="text-cyan-400" />
                Clothing & Fashion Inventory Control
              </h1>
              <p className="text-xs text-slate-400">
                Track SKU size/color variants, bin locations (A-12, B-08), and reorder thresholds across distribution hubs.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setAddStockModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-lg shadow-cyan-600/20"
              >
                <Plus size={16} />
                <span>+ Add / Adjust Stock</span>
              </button>

              <button
                onClick={fetchInventory}
                className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                title="Refresh Inventory"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full max-w-md">
              <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search by SKU, product name, size (M, XL, 32), color (Black, Blue), or bin..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
              <span>Showing {filtered.length} variant records</span>
            </div>
          </div>

          {/* Stock Health Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.slice(0, 6).map(item => {
              const total = item.total_qty || 1
              const avail = item.available_qty || 0
              const minThresh = item.product?.min_threshold || item.reorder_level || 30
              const isCritical = avail < 15
              const isLow = avail >= 15 && avail < minThresh

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl glass-panel border card-hover ${
                    isCritical
                      ? 'border-rose-500/50 bg-rose-950/20'
                      : isLow
                      ? 'border-amber-500/40 bg-amber-950/10'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider mono-font">
                        {item.product?.sku || `SKU #${item.product_id}`}
                      </span>
                      <h3 className="font-bold text-sm text-slate-100 mt-0.5 font-display">
                        {item.product?.name || `Product #${item.product_id}`}
                      </h3>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono border ${
                        isCritical
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                          : isLow
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      }`}
                    >
                      {isCritical ? '🔴 CRITICAL' : isLow ? '🟡 LOW' : '🟢 HEALTHY'}
                    </span>
                  </div>

                  {/* Size, Color & Bin Location Badges */}
                  <div className="flex items-center gap-2 my-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                      Size: <strong className="text-slate-100">{item.product?.size || 'M'}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                      Color: <strong className="text-slate-100">{item.product?.color || 'Black'}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-cyan-400 flex items-center gap-1 ml-auto">
                      <MapPin size={12} />
                      <strong>{item.bin_location || 'A-12'}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 my-3 text-center">
                    <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block font-mono">Available</span>
                      <span className="text-base font-black text-slate-100 mono-font">{avail}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block font-mono">Reserved</span>
                      <span className="text-base font-black text-slate-100 mono-font">{item.reserved_qty || 0}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80">
                      <span className="text-[10px] text-slate-500 block font-mono">Damaged</span>
                      <span className="text-base font-black text-rose-400 mono-font">{item.damaged_qty || 0}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 mt-2 font-mono">
                    <span>Reorder Level: <strong>{minThresh}</strong></span>
                    {isCritical ? (
                      <span className="text-rose-400 font-extrabold uppercase">Critical Reorder</span>
                    ) : isLow ? (
                      <span className="text-amber-400 font-extrabold uppercase">Reorder Recommended</span>
                    ) : (
                      <span className="text-emerald-400 font-extrabold uppercase">Optimal</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Full Inventory Data Table */}
          <div className="p-5 rounded-2xl glass-panel border border-slate-800 space-y-4">
            <h3 className="font-bold text-sm text-slate-100 font-display uppercase tracking-wider">
              GARMENT & FASHION INVENTORY VARIANTS
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px] font-mono">
                    <th className="pb-3 px-3">Variant SKU</th>
                    <th className="pb-3 px-3">Product Line</th>
                    <th className="pb-3 px-3">Category</th>
                    <th className="pb-3 px-3">Size</th>
                    <th className="pb-3 px-3">Color</th>
                    <th className="pb-3 px-3">Bin Location</th>
                    <th className="pb-3 px-3">Total Qty</th>
                    <th className="pb-3 px-3">Available</th>
                    <th className="pb-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  {filtered.map(i => {
                    const minThresh = i.product?.min_threshold || i.reorder_level || 30
                    const isCritical = i.available_qty < 15
                    const isLow = i.available_qty >= 15 && i.available_qty < minThresh
                    return (
                      <tr key={i.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3 font-bold text-cyan-400 mono-font">
                          {i.product?.sku || `SKU-${i.product_id}`}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-200 font-display">
                          {i.product?.name || `Product #${i.product_id}`}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {i.product?.category || 'Apparel'}
                        </td>
                        <td className="py-3 px-3 text-slate-100 font-bold mono-font">
                          {i.product?.size || 'M'}
                        </td>
                        <td className="py-3 px-3 text-slate-300">
                          {i.product?.color || 'Black'}
                        </td>
                        <td className="py-3 px-3 font-bold text-amber-400 mono-font">
                          {i.bin_location || 'A-12'}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-100 mono-font">{i.total_qty}</td>
                        <td className="py-3 px-3 font-bold text-emerald-400 mono-font">{i.available_qty}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-mono border ${
                              isCritical
                                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                                : isLow
                                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                            }`}
                          >
                            {isCritical ? 'Critical' : isLow ? 'Low Stock' : 'Healthy'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Add Stock Modal */}
      {addStockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg p-6 rounded-2xl glass-panel border border-slate-700 shadow-2xl bg-slate-900/95 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <PackagePlus className="text-cyan-400" size={22} />
                <h2 className="text-lg font-bold text-slate-100 uppercase tracking-tight font-display">
                  + Receive & Add Inventory Stock
                </h2>
              </div>
              <button
                onClick={() => setAddStockModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/50 flex items-center gap-2.5 text-rose-200 text-xs animate-in slide-in-from-top-1">
                <AlertCircle size={18} className="text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg ? (
              <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-500/50 flex items-center gap-3 text-emerald-300 animate-in zoom-in-95 duration-150">
                <CheckCircle2 size={24} className="text-emerald-400 shrink-0" />
                <span className="text-xs font-bold font-mono">{successMsg}</span>
              </div>
            ) : (
              <form onSubmit={handleAddStockSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Select Garment / Product Variant</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                    value={selectedProductId}
                    onChange={e => setSelectedProductId(Number(e.target.value))}
                  >
                    {productsList.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.sku} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">Target Warehouse Facility</label>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500"
                    value={targetWarehouseId}
                    onChange={e => setTargetWarehouseId(Number(e.target.value))}
                  >
                    {warehousesList.map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} (Hub #{w.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-medium mb-1">Quantity Received</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500 mono-font font-bold"
                      value={addQty}
                      onChange={e => setAddQty(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-rose-400 font-medium mb-1">Damaged Qty (Quarantine)</label>
                    <input
                      type="number"
                      min="0"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-rose-300 focus:outline-none focus:border-rose-500 mono-font font-bold"
                      value={damagedQty}
                      onChange={e => setDamagedQty(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>Net Good Stock to Available:</span>
                  <strong className="text-emerald-400 text-xs">
                    {Math.max(0, addQty - damagedQty)} units
                  </strong>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setAddStockModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingStock}
                    className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors shadow-lg shadow-cyan-600/20 disabled:opacity-50 flex items-center gap-2"
                  >
                    {submittingStock ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Processing Receiving...</span>
                      </>
                    ) : (
                      <span>Confirm & Add Stock</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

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
