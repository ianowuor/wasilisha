'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { updateOrderStatus } from './actions'

export default function OrderList({ initialOrders }: { initialOrders: any[] }) {
    const [orders, setOrders] = useState(initialOrders)
    const [selectedOrder, setSelectedOrder] = useState<any>(null)
    const supabase = createClient()

    useEffect(() => {
        const channel = supabase
            .channel('wasilisha-live')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'orders' },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setOrders((prev) => [payload.new, ...prev])
                    } else if (payload.eventType === 'UPDATE') {
                        setOrders((prev) => prev.map(o => o.id === payload.new.id ? payload.new : o))
                    }
                }
            )
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [supabase])

    const handleStatusChange = async (id: string, status: string) => {
        // 1. Optimistic Update: Update the UI immediately
        setOrders((prev) =>
            prev.map((order) =>
                order.id === id ? { ...order, status: status } : order
            )
        );

        // 2. If the side panel is open for this order, update it too
        if (selectedOrder?.id === id) {
            setSelectedOrder((prev: any) => ({ ...prev, status: status }));
        }

        // 3. Trigger the database update
        try {
            await updateOrderStatus(id, status);
        } catch (error) {
            // Rollback if the database update fails
            console.error("Failed to update status:", error);
            setOrders(initialOrders);
        }
    }

    return (
        <div className="flex flex-col lg:flex-row gap-6">
            {/* Table Section */}
            <div className={`transition-all duration-300 ${selectedOrder ? 'lg:w-2/3' : 'w-full'}`}>
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white text-[10px] uppercase tracking-widest">
                                <th className="p-6">Customer</th>
                                <th className="p-6">Location</th>
                                <th className="p-6">Amount</th>
                                <th className="p-6 text-center">Receipt Proof</th>
                                <th className="p-6">Status Update</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {orders.map((order) => (
                                <tr
                                    key={order.id}
                                    onClick={() => setSelectedOrder(order)}
                                    className={`cursor-pointer transition-colors ${selectedOrder?.id === order.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                                >
                                    <td className="p-6">
                                        <p className="font-bold text-slate-900 leading-none">{order.customer_name}</p>
                                        <p className="text-xs text-slate-500 mt-1">{order.customer_phone}</p>
                                    </td>
                                    <td className="p-6">
                                        <p className="text-sm text-slate-600 font-medium line-clamp-2 max-w-[200px]">
                                            {order.delivery_location}
                                        </p>
                                    </td>
                                    <td className="p-6">
                                        <p className="font-black text-slate-900">Ksh {order.amount.toLocaleString()}</p>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex justify-center">
                                            {/* Thumbnail in the table so you don't even have to click to see it */}
                                            <div className="h-16 w-12 bg-slate-100 rounded-md overflow-hidden border border-slate-200 shadow-sm relative group">
                                                <img
                                                    src={order.receipt_url}
                                                    alt="Proof"
                                                    className="h-full w-full object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <span className="text-[8px] text-white font-black">VIEW</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex flex-col gap-2">
                                            <span className={`w-fit px-2 py-0.5 rounded text-[10px] font-black uppercase ${order.status === 'paid' ? 'bg-green-100 text-green-700' :
                                                    order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-amber-100 text-amber-700'
                                                }`}>
                                                {order.status}
                                            </span>
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                className="text-xs border-2 border-slate-200 rounded-lg p-1 font-bold outline-none focus:border-slate-900 bg-white"
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="paid">Paid</option>
                                                <option value="shipped">Shipped</option>
                                            </select>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Expanded Verification Side Panel */}
            {selectedOrder && (
                <div className="lg:w-1/3 bg-white rounded-3xl border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] p-6 sticky top-6 h-[fit-content] animate-in slide-in-from-right-5 duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-black text-2xl italic text-slate-900 tracking-tighter">VERIFY PAYMENT</h3>
                        <button onClick={() => setSelectedOrder(null)} className="h-8 w-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors">✕</button>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-slate-50 p-4 rounded-2xl border-2 border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Delivery Destination</p>
                            <p className="text-sm font-bold text-slate-700 leading-tight">{selectedOrder.delivery_location}</p>
                        </div>

                        <div className="relative aspect-[3/4] w-full bg-slate-100 rounded-2xl overflow-hidden border-2 border-slate-900 group">
                            <img
                                src={selectedOrder.receipt_url}
                                alt="M-Pesa Receipt Full"
                                className="object-contain w-full h-full"
                            />
                            <a
                                href={selectedOrder.receipt_url}
                                target="_blank"
                                className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black shadow-sm border border-slate-200"
                            >
                                OPEN FULL ↗
                            </a>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleStatusChange(selectedOrder.id, 'paid')}
                                className="bg-green-500 text-white py-4 rounded-2xl font-black text-lg shadow-[0_5px_0_0_rgba(21,128,61,1)] active:translate-y-1 active:shadow-none transition-all uppercase"
                            >
                                Paid
                            </button>
                            <button
                                onClick={() => handleStatusChange(selectedOrder.id, 'shipped')}
                                className="bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-[0_5px_0_0_rgba(29,78,216,1)] active:translate-y-1 active:shadow-none transition-all uppercase"
                            >
                                Ship
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}