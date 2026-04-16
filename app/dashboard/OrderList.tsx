'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function OrderList({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders)
  const supabase = createClient()

  useEffect(() => {
    // 1. Subscribe to changes in the 'orders' table
    const channel = supabase
      .channel('realtime-orders')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          // 2. Add the new order to the top of the list
          setOrders((prev) => [payload.new, ...prev])
          // Optional: Add a notification sound here!
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  return (
    <tbody className="divide-y divide-slate-100">
      {orders.length === 0 ? (
        <tr>
          <td colSpan={5} className="p-10 text-center text-slate-400 italic">
            No orders yet. Share your link to start selling!
          </td>
        </tr>
      ) : (
        orders.map((order) => (
          <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="p-6">
              <p className="font-bold text-slate-900">{order.customer_name}</p>
              <p className="text-xs text-slate-500">{order.customer_phone}</p>
            </td>
            <td className="p-6 text-sm text-slate-600">{order.delivery_location}</td>
            <td className="p-6 font-black text-slate-900">Ksh {order.amount}</td>
            <td className="p-6 text-center">
              <a 
                href={order.receipt_url} 
                target="_blank" 
                className="inline-flex items-center gap-2 text-blue-600 font-bold text-sm hover:underline"
              >
                View Proof
              </a>
            </td>
            <td className="p-6">
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${
                order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
              }`}>
                {order.status}
              </span>
            </td>
          </tr>
        ))
      )}
    </tbody>
  )
}