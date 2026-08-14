import React, { useEffect, useState } from 'react'
import api from '../api'
import { useWarehouse } from '../context/WarehouseContext'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import CommandPalette from '../components/CommandPalette'
import AIAssistantDrawer from '../components/AIAssistantDrawer'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  ShoppingBag,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  ArrowRight,
  Package,
  AlertCircle,
  X
} from 'lucide-react'

interface OrderItem {
  id: number
  order_reference: string
  seller_name: string
  warehouse_name: string
  status: string
  priority: string
  total_items: number
  customer_name: string
  tracking_number?: string
  carrier?: string
  created_at?: string
}

const kanbanColumns = [
  { id: 'pending', label: 'Pending', color: 'border-slate-700 bg-slate-900/40 text-slate-300' },
  { id: 'confirmed', label: 'Confirmed', color: 'border-blue-500/30 bg-blue-950/20 text-blue-400' },
  { id: 'reserved', label: 'Reserved', color: 'border-indigo-500/30 bg-indigo-950/20 text-indigo-400' },
  { id: 'picking', label: 'Picking', color: 'border-cyan-500/30 bg-cyan-950/20 text-cyan-400' },
  { id: 'packed', label: 'Packed', color: 'border-violet-500/30 bg-violet-950/20 text-violet-400' },
  { id: 'label_created', label: 'Label Created', color: 'border-yellow-500/30 bg-yellow-950/20 text-yellow-400' },
  { id: 'ready', label: 'Ready', color: 'border-amber-500/30 bg-amber-950/20 text-amber-400' },
  { id: 'shipped', label: 'Shipped', color: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400' }
]

export default function OrdersPage(): JSX.Element {
  const { selectedWarehouseId } = useWarehouse()
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null)

  // Drawers
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false)

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/', { params: { warehouse_id: selectedWarehouseId } })
      setOrders(res.data)
    } catch {
      setOrders([
        { id: 1, order_reference: 'WF-2048', seller_name: 'Acme Tech', warehouse_name: 'Reno Warehouse', status: 'picking', priority: 'urgent', total_items: 4, customer_name: 'Acro Corp', carrier: 'FedEx Express' },
        { id: 2, order_reference: 'WF-2049', seller_name: 'Apex Logistics', warehouse_name: 'Reno Warehouse', status: 'pending', priority: 'normal', total_items: 2, customer_name: 'Global Tech', carrier: 'UPS Ground' },
        { id: 3, order_reference: 'WF-2050', seller_name: 'Acme Tech', warehouse_name: 'Columbus Warehouse', status: 'reserved', priority: 'high', total_items: 8, customer_name: 'Nexus Direct', carrier: 'UPS Express' },
        { id: 4, order_reference: 'WF-2051', seller_name: 'Apex Logistics', warehouse_name: 'Reno Warehouse', status: 'packed', priority: 'normal', total_items: 1, customer_name: 'Starlight Retail', carrier: 'DHL Express' },
        { id: 5, order_reference: 'WF-2052', seller_name: 'Acme Tech', warehouse_name: 'Columbus Warehouse', status: 'shipped', priority: 'normal', total_items: 3, customer_name: 'Vanguard Systems', carrier: 'FedEx Ground' },
        { id: 6, order_reference: 'WF-2053', seller_name: 'Acme Tech', warehouse_name: 'Reno Warehouse', status: 'ready', priority: 'urgent', total_items: 5, customer_name: 'BlueSky Freight', carrier: 'FedEx Express' }
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [selectedWarehouseId])

  const moveOrderStatus = async (orderId: number, currentStatus: string) => {
    const statusOrder = ['pending', 'confirmed', 'reserved', 'picking', 'packed', 'label_created', 'ready', 'shipped']
    const idx = statusOrder.indexOf(currentStatus)
    if (idx === -1 || idx === statusOrder.length - 1) return

    const nextStatus = statusOrder[idx + 1]

    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus })
      setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: nextStatus } : o)))
    } catch {
      setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: nextStatus } : o)))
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

        <main className="p-6 space-y-6 max-w-[1700px] mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-100 uppercase flex items-center gap-2">
                <ShoppingBag size={24} className="text-cyan-400" />
                ORDER CONTROL CENTER
              </h1>
              <p className="text-xs text-slate-400">
                Kanban-style fulfillment pipeline with strict stage progression.
              </p>
            </div>
          </div>

          {/* Kanban Board Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-3 overflow-x-auto pb-4">
            {kanbanColumns.map(col => {
              const colOrders = orders.filter(o => o.status === col.id)
              return (
                <div
                  key={col.id}
                  className={`p-3 rounded-2xl border ${col.color} flex flex-col justify-between min-h-[500px] min-w-[200px]`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3">
                    <span className="font-bold text-xs uppercase tracking-wider">{col.label}</span>
                    <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-slate-900 border border-slate-800 text-slate-200">
                      {colOrders.length}
                    </span>
                  </div>

                  {/* Cards Feed */}
                  <div className="space-y-2.5 flex-1">
                    {colOrders.map(ord => (
                      <div
                        key={ord.id}
                        onClick={() => setSelectedOrder(ord)}
                        className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer shadow-md card-hover space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-cyan-400 mono-font">{ord.order_reference}</span>
                          <span
                            className={`px-1.5 py-0.5 text-[9px] font-bold uppercase rounded ${
                              ord.priority === 'urgent'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : ord.priority === 'high'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {ord.priority}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-semibold text-xs text-slate-200 truncate">{ord.customer_name}</h4>
                          <span className="text-[10px] text-slate-400 block">{ord.seller_name}</span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800">
                          <span>{ord.total_items} items</span>
                          {ord.status !== 'shipped' && (
                            <button
                              onClick={e => {
                                e.stopPropagation()
                                moveOrderStatus(ord.id, ord.status)
                              }}
                              className="px-2 py-1 rounded bg-cyan-950 text-cyan-400 hover:bg-cyan-900 font-bold flex items-center gap-1"
                              title="Advance Status"
                            >
                              <span>Next</span>
                              <ArrowRight size={10} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      </div>

      {/* Order Detail Drawer Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md h-full bg-slate-900 border-l border-slate-800 p-6 space-y-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-bold text-cyan-400 mono-font">{selectedOrder.order_reference}</span>
                  <h3 className="font-extrabold text-lg text-slate-100">{selectedOrder.customer_name}</h3>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400">Status Stage</span>
                  <span className="font-bold text-cyan-400 uppercase">{selectedOrder.status}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400">Seller</span>
                  <span className="font-bold text-slate-200">{selectedOrder.seller_name}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400">Warehouse Facility</span>
                  <span className="font-bold text-slate-200">{selectedOrder.warehouse_name}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-400">Carrier</span>
                  <span className="font-bold text-slate-200">{selectedOrder.carrier || 'FedEx Express'}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
              {selectedOrder.status !== 'shipped' && (
                <button
                  onClick={() => {
                    moveOrderStatus(selectedOrder.id, selectedOrder.status)
                    setSelectedOrder(null)
                  }}
                  className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors shadow-lg shadow-cyan-600/20"
                >
                  Advance Order Stage →
                </button>
              )}
            </div>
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
