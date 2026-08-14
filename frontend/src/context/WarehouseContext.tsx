import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../api'

export interface Warehouse {
  id: number
  name: string
  address?: string
  city?: string
  state?: string
}

interface WarehouseContextType {
  warehouses: Warehouse[]
  selectedWarehouseId: number // 0 = All Warehouses
  setSelectedWarehouseId: (id: number) => void
  selectedWarehouseName: string
  loading: boolean
  refetchWarehouses: () => Promise<void>
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined)

export const WarehouseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [selectedWarehouseId, setSelectedWarehouseIdState] = useState<number>(() => {
    return parseInt(localStorage.getItem('wf_warehouse_id') || '0')
  })
  const [loading, setLoading] = useState<boolean>(true)

  const fetchWarehouses = async () => {
    try {
      const res = await api.get('/warehouses/')
      setWarehouses(res.data)
    } catch {
      setWarehouses([
        { id: 1, name: 'Reno Warehouse', address: '100 Logistics Blvd', city: 'Reno', state: 'NV' },
        { id: 2, name: 'Columbus Warehouse', address: '500 Fulfillment Way', city: 'Columbus', state: 'OH' }
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWarehouses()
  }, [])

  const setSelectedWarehouseId = (id: number) => {
    setSelectedWarehouseIdState(id)
    localStorage.setItem('wf_warehouse_id', id.toString())
  }

  const selectedWh = warehouses.find(w => w.id === selectedWarehouseId)
  const selectedWarehouseName = selectedWarehouseId === 0 ? 'All Warehouses' : (selectedWh?.name || 'Selected Warehouse')

  return (
    <WarehouseContext.Provider
      value={{
        warehouses,
        selectedWarehouseId,
        setSelectedWarehouseId,
        selectedWarehouseName,
        loading,
        refetchWarehouses: fetchWarehouses
      }}
    >
      {children}
    </WarehouseContext.Provider>
  )
}

export const useWarehouse = () => {
  const context = useContext(WarehouseContext)
  if (!context) throw new Error('useWarehouse must be used within WarehouseProvider')
  return context
}
