import React, { useEffect, useState } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Inbox,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  Package,
  Building2,
  Users,
  Search,
  AlertTriangle
} from 'lucide-react'

interface Product {
  id: number
  sku: string
  name: string
}
interface Warehouse {
  id: number
  name: string
}
interface Seller {
  id: number
  company_name: string
}

interface ReceiveItem {
  product_id: number
  sku: string
  name: string
  qty: number
  damaged: number
}

const steps = [
  '01 Shipment',
  '02 Seller',
  '03 Warehouse',
  '04 Scan Products',
  '05 Quantity',
  '06 Damage Check',
  '07 Review',
  '08 Receive'
]

export default function ReceivingPage(): JSX.Element {
  const [currentStep, setCurrentStep] = useState(0)

  const [trackingNumber, setTrackingNumber] = useState(`TRK-${Date.now()}`)
  const [ticketNumber, setTicketNumber] = useState('')
  const [sellerId, setSellerId] = useState<number>(0)
  const [warehouseId, setWarehouseId] = useState<number>(0)
  const [items, setItems] = useState<ReceiveItem[]>([])

  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [sellers, setSellers] = useState<Seller[]>([])

  const [scanSkuInput, setScanSkuInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [receivedResult, setReceivedResult] = useState<any>(null)

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  useEffect(() => {
    api.get('/products/').then(r => setProducts(r.data)).catch(() => {})
    api.get('/warehouses/').then(r => setWarehouses(r.data)).catch(() => {})
    api.get('/sellers/').then(r => setSellers(r.data)).catch(() => {})
  }, [])

  const addProductToItems = (p: Product) => {
    if (items.some(i => i.product_id === p.id)) return
    setItems(prev => [
      ...prev,
      { product_id: p.id, sku: p.sku, name: p.name, qty: 1, damaged: 0 }
    ])
    setScanSkuInput('')
  }

  const handleReceiveSubmit = async () => {
    if (!warehouseId || !sellerId || items.length === 0) {
      alert('Please select warehouse, seller, and at least one product.')
      return
    }

    setSubmitting(true)
    const payload = {
      tracking_number: trackingNumber,
      ticket_number: ticketNumber,
      seller_id: sellerId,
      warehouse_id: warehouseId,
      items: items.map(i => ({ product_id: i.product_id, qty: i.qty, damaged: i.damaged }))
    }

    try {
      const res = await api.post('/inventory/receive', payload)
      setReceivedResult(res.data)
      setCurrentStep(7)
    } catch {
      alert('Receiving failed. Check API logs.')
    } finally {
      setSubmitting(false)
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

        <main className="p-6 space-y-6 max-w-[1200px] mx-auto w-full">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
              <Inbox size={24} className="text-cyan-400" />
              MULTI-STEP INBOUND RECEIVING
            </h1>
            <p className="text-xs text-slate-400">
              Guided 8-step receiving workflow with duplicate prevention & multi-SKU validation.
            </p>
          </div>

          {/* Stepper Bar */}
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between overflow-x-auto gap-2">
            {steps.map((st, idx) => (
              <div
                key={idx}
                onClick={() => {
                  if (idx <= currentStep) setCurrentStep(idx)
                }}
                className={`flex items-center gap-2 cursor-pointer whitespace-nowrap text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                  currentStep === idx
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                    : idx < currentStep
                    ? 'text-emerald-400 hover:bg-slate-800'
                    : 'text-slate-500 opacity-60'
                }`}
              >
                <span>{st}</span>
                {idx < steps.length - 1 && <ChevronRight size={14} className="text-slate-600" />}
              </div>
            ))}
          </div>

          {/* Step Panels */}
          <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
            {/* Step 0: Shipment Details */}
            {currentStep === 0 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  Step 01: Shipment Tracking Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Tracking Number</label>
                    <input
                      type="text"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      value={trackingNumber}
                      onChange={e => setTrackingNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Ticket Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. TICKET-9901"
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                      value={ticketNumber}
                      onChange={e => setTicketNumber(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Seller Selection */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  Step 02: Select Inbound Seller
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {sellers.map(s => (
                    <div
                      key={s.id}
                      onClick={() => setSellerId(s.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        sellerId === s.id
                          ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <h4 className="font-bold text-sm">{s.company_name}</h4>
                      <p className="text-xs text-slate-400">Seller ID: #{s.id}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Warehouse Selection */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  Step 03: Select Target Facility
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {warehouses.map(w => (
                    <div
                      key={w.id}
                      onClick={() => setWarehouseId(w.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        warehouseId === w.id
                          ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <h4 className="font-bold text-sm">{w.name}</h4>
                      <p className="text-xs text-slate-400">Facility ID: #{w.id}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Scan Products */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  Step 04: Add / Scan Products to Receiving List
                </h3>

                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    placeholder="Enter SKU or Product Name..."
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    value={scanSkuInput}
                    onChange={e => setScanSkuInput(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {products
                    .filter(
                      p =>
                        scanSkuInput === '' ||
                        p.sku.toLowerCase().includes(scanSkuInput.toLowerCase()) ||
                        p.name.toLowerCase().includes(scanSkuInput.toLowerCase())
                    )
                    .slice(0, 4)
                    .map(p => (
                      <div
                        key={p.id}
                        onClick={() => addProductToItems(p)}
                        className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-cyan-500/40"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-cyan-400 mono-font">{p.sku}</span>
                          <h4 className="font-semibold text-xs text-slate-200">{p.name}</h4>
                        </div>
                        <Plus size={16} className="text-cyan-400" />
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Step 4: Quantities & Damage */}
            {(currentStep === 4 || currentStep === 5) && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  {currentStep === 4 ? 'Step 05: Verify Quantities' : 'Step 06: Damage Quarantine Check'}
                </h3>

                <div className="space-y-3">
                  {items.map((it, idx) => (
                    <div
                      key={it.product_id}
                      className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-cyan-400 mono-font">{it.sku}</span>
                        <h4 className="font-semibold text-xs text-slate-200">{it.name}</h4>
                      </div>

                      <div className="flex items-center gap-4">
                        <div>
                          <label className="text-[10px] text-slate-400 block">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            className="w-20 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-100 text-center mono-font"
                            value={it.qty}
                            onChange={e => {
                              const val = parseInt(e.target.value || '1')
                              setItems(prev =>
                                prev.map((x, i) => (i === idx ? { ...x, qty: val } : x))
                              )
                            }}
                          />
                        </div>

                        {currentStep === 5 && (
                          <div>
                            <label className="text-[10px] text-rose-400 block">Damaged</label>
                            <input
                              type="number"
                              min="0"
                              className="w-20 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-rose-400 text-center mono-font"
                              value={it.damaged}
                              onChange={e => {
                                const val = parseInt(e.target.value || '0')
                                setItems(prev =>
                                  prev.map((x, i) => (i === idx ? { ...x, damaged: val } : x))
                                )
                              }}
                            />
                          </div>
                        )}

                        <button
                          onClick={() => setItems(prev => prev.filter((_, i) => i !== idx))}
                          className="p-1 text-rose-400 hover:bg-slate-800 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Review */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-2">
                  Step 07: Review Inbound Summary Before Submission
                </h3>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950/60">
                    <span className="text-slate-400">Tracking Number:</span>
                    <p className="font-bold text-slate-200 mono-font">{trackingNumber}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/60">
                    <span className="text-slate-400">Total SKUs:</span>
                    <p className="font-bold text-slate-200">{items.length} lines</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 7: Completed */}
            {currentStep === 7 && receivedResult && (
              <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-3">
                <CheckCircle2 size={48} className="mx-auto text-emerald-400" />
                <h3 className="font-bold text-lg text-emerald-300">Inbound Shipment Successfully Received</h3>
                <p className="text-xs text-slate-300">
                  Shipment ID: #{receivedResult.shipment_id || 'SH-1029'} · Inventory updated reactively across WMS database.
                </p>
              </div>
            )}

            {/* Stepper Control Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                disabled={currentStep === 0 || currentStep === 7}
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700 disabled:opacity-40"
              >
                Previous Step
              </button>

              {currentStep < 6 ? (
                <button
                  onClick={() => setCurrentStep(prev => prev + 1)}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-lg shadow-cyan-600/20"
                >
                  Next Step
                </button>
              ) : currentStep === 6 ? (
                <button
                  disabled={submitting}
                  onClick={handleReceiveSubmit}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg shadow-emerald-600/20"
                >
                  {submitting ? 'Processing Submission...' : 'Finalize & Receive Shipment'}
                </button>
              ) : null}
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
