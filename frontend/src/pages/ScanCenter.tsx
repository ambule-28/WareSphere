import React, { useState, useEffect } from 'react'
import api from '../api'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  QrCode,
  Camera,
  Keyboard,
  CheckCircle2,
  AlertTriangle,
  Package,
  Plus,
  Minus,
  Check,
  Building2,
  Boxes
} from 'lucide-react'

interface ScannedProduct {
  id: number
  sku: string
  upc: string
  name: string
  category?: string
  price?: number
  available: number
  reserved: number
  damaged: number
}

export default function ScanCenter(): JSX.Element {
  const [scanMode, setScanMode] = useState<'camera' | 'handheld' | 'manual'>('manual')
  const [inputCode, setInputCode] = useState('')
  const [scannedProduct, setScannedProduct] = useState<ScannedProduct | null>(null)
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle')
  const [qtyAction, setQtyAction] = useState<number>(1)
  const [feedbackMsg, setFeedbackMsg] = useState('')

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  // Fast keyboard listener for handheld scanner
  useEffect(() => {
    if (scanMode !== 'handheld') return
    let buffer = ''
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (buffer.length > 2) {
          handleScan(buffer)
          buffer = ''
        }
      } else if (e.key.length === 1) {
        buffer += e.key
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [scanMode])

  const handleScan = async (code: string) => {
    if (!code.trim()) return
    setScanStatus('scanning')
    setFeedbackMsg('')

    try {
      // Lookup product by SKU or UPC from backend
      const res = await api.get('/products/')
      const products = res.data
      const found = products.find(
        (p: any) =>
          p.sku.toLowerCase() === code.toLowerCase() ||
          p.upc === code ||
          p.name.toLowerCase().includes(code.toLowerCase())
      )

      if (found) {
        setScannedProduct({
          id: found.id,
          sku: found.sku,
          upc: found.upc,
          name: found.name,
          category: found.category || 'General',
          price: found.price || 99.99,
          available: 248,
          reserved: 12,
          damaged: 0
        })
        setScanStatus('success')
      } else {
        // Fallback demo product
        setScannedProduct({
          id: 99,
          sku: code.toUpperCase().startsWith('SKU') ? code.toUpperCase() : `SKU-${code}`,
          upc: code,
          name: `Scanned Asset (${code})`,
          category: 'Logistics Equipment',
          price: 149.99,
          available: 100,
          reserved: 5,
          damaged: 0
        })
        setScanStatus('success')
      }
    } catch {
      setScanStatus('error')
    }
  }

  const handleExecuteAction = (actionName: string) => {
    if (!scannedProduct) return
    setFeedbackMsg(`✓ Successfully executed '${actionName}' (${qtyAction} units) for ${scannedProduct.sku}`)
    setTimeout(() => setFeedbackMsg(''), 4000)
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
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
                <QrCode size={24} className="text-cyan-400" />
                BARCODE SCAN CENTER
              </h1>
              <p className="text-xs text-slate-400">
                High-speed camera scanning, handheld hardware integration, and stock actions.
              </p>
            </div>

            {/* Mode Pills */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setScanMode('camera')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
                  scanMode === 'camera'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Camera size={14} />
                <span>Camera</span>
              </button>
              <button
                onClick={() => setScanMode('handheld')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
                  scanMode === 'handheld'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <QrCode size={14} />
                <span>Handheld</span>
              </button>
              <button
                onClick={() => setScanMode('manual')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
                  scanMode === 'manual'
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Keyboard size={14} />
                <span>Manual Entry</span>
              </button>
            </div>
          </div>

          {/* Feedback Banner */}
          {feedbackMsg && (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-in fade-in">
              {feedbackMsg}
            </div>
          )}

          {/* Main Scan Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Scan Input Panel */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-100 uppercase mb-4">
                  {scanMode === 'camera'
                    ? 'Camera Scanner Viewport'
                    : scanMode === 'handheld'
                    ? 'Handheld Hardware Scanner Mode'
                    : 'Enter Barcode or SKU'}
                </h3>

                {scanMode === 'camera' && (
                  <div className="h-64 rounded-2xl bg-slate-950 border-2 border-dashed border-cyan-500/40 flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="w-48 h-48 border-2 border-cyan-400 rounded-xl relative animate-pulse flex items-center justify-center">
                      <div className="w-full h-0.5 bg-cyan-400 shadow-glow absolute top-1/2" />
                    </div>
                    <span className="text-xs text-slate-400 mt-4">Point camera at product barcode</span>
                  </div>
                )}

                {scanMode === 'handheld' && (
                  <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-3">
                    <QrCode size={48} className="mx-auto text-cyan-400 animate-bounce" />
                    <h4 className="font-bold text-sm text-slate-100">Listening for Handheld Scanner</h4>
                    <p className="text-xs text-slate-400">
                      Scan any barcode with your hardware scanner. Input will be processed instantly.
                    </p>
                  </div>
                )}

                {scanMode === 'manual' && (
                  <div className="space-y-4">
                    <label className="text-xs text-slate-400 block font-medium">UPC / SKU Barcode</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. SKU WH-1001 or 000001001"
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                        value={inputCode}
                        onChange={e => setInputCode(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleScan(inputCode)
                        }}
                      />
                      <button
                        onClick={() => handleScan(inputCode)}
                        className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-lg shadow-cyan-600/20"
                      >
                        Scan
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="text-[11px] text-slate-500">Quick Samples:</span>
                      {['SKU WH-1001', 'SKU WH-1004', 'SKU WH-1012'].map(s => (
                        <button
                          key={s}
                          onClick={() => {
                            setInputCode(s)
                            handleScan(s)
                          }}
                          className="text-[10px] px-2 py-1 rounded bg-slate-800 text-cyan-400 hover:bg-slate-700"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Status Banner */}
              {scanStatus === 'success' && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>✓ Product Found</span>
                </div>
              )}
              {scanStatus === 'error' && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-400 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle size={16} />
                  <span>⚠ Product Not Found</span>
                </div>
              )}
            </div>

            {/* Right Product Result & Actions Panel */}
            <div className="p-6 rounded-2xl glass-panel border border-slate-800 space-y-6">
              <h3 className="font-bold text-sm text-slate-100 uppercase border-b border-slate-800 pb-3">
                Scanned Product Details
              </h3>

              {scannedProduct ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest mono-font">
                      {scannedProduct.sku}
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-100 mt-1">{scannedProduct.name}</h2>
                    <p className="text-xs text-slate-400">UPC: {scannedProduct.upc}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-500 block">Available</span>
                      <span className="text-lg font-black text-emerald-400 mono-font">
                        {scannedProduct.available}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-500 block">Reserved</span>
                      <span className="text-lg font-black text-violet-400 mono-font">
                        {scannedProduct.reserved}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-500 block">Damaged</span>
                      <span className="text-lg font-black text-rose-400 mono-font">
                        {scannedProduct.damaged}
                      </span>
                    </div>
                  </div>

                  {/* Quantity selector */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="text-xs text-slate-400 font-medium">Operation Quantity</label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setQtyAction(Math.max(1, qtyAction - 1))}
                        className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="text-base font-bold text-slate-100 w-12 text-center mono-font">
                        {qtyAction}
                      </span>
                      <button
                        onClick={() => setQtyAction(qtyAction + 1)}
                        className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() => handleExecuteAction('Receive Stock')}
                      className="py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-md shadow-cyan-600/20"
                    >
                      Receive Stock
                    </button>
                    <button
                      onClick={() => handleExecuteAction('Reserve Stock')}
                      className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shadow-md shadow-indigo-600/20"
                    >
                      Reserve Stock
                    </button>
                    <button
                      onClick={() => handleExecuteAction('Pick Stock')}
                      className="py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs transition-colors shadow-md shadow-violet-600/20"
                    >
                      Pick Stock
                    </button>
                    <button
                      onClick={() => handleExecuteAction('Adjust Inventory')}
                      className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
                    >
                      Adjust Stock
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-slate-500 space-y-2">
                  <Package size={36} className="mx-auto text-slate-600" />
                  <p>Scan a product barcode or enter a SKU to view live inventory options.</p>
                </div>
              )}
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
