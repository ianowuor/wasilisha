import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import OrderList from './OrderList'
import CopyButton from '@/components/CopyButton'

export default async function Dashboard() {
    const supabase = await createClient()

    // 1. Check if user is logged in
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // 2. Fetch orders for this seller
    const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

    // 3. Create the unique order link for this seller
    // In production, use your actual domain
    const publicOrderLink = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/order/${user.id}`

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-10">
            <div className="max-w-6xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900">Seller Dashboard</h1>
                        <p className="text-slate-500">Manage your Wasilisha orders and verify payments.</p>
                    </div>

                    {/* <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Your Public Order Link</span>
            <div className="flex gap-2">
              <input 
                readOnly 
                value={publicOrderLink} 
                className="bg-slate-50 px-3 py-1 rounded text-sm border border-slate-100 w-64 outline-none"
              />
              <button className="bg-slate-900 text-white px-4 py-1 rounded-lg text-sm font-bold hover:bg-slate-800 transition">
                Copy
              </button>
            </div>
          </div> */}
                    <div className="flex gap-2">
                        <input
                            readOnly
                            id="order-link"
                            value={publicOrderLink}
                            className="bg-slate-50 px-3 py-1 rounded text-sm border border-slate-100 w-64 outline-none text-slate-900"
                        />
                        <CopyButton text={publicOrderLink} />
                    </div>
                </header>

                {/* Orders Table */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white text-xs uppercase tracking-widest">
                                <th className="p-6">Customer</th>
                                <th className="p-6">Location</th>
                                <th className="p-6">Amount</th>
                                <th className="p-6">Receipt</th>
                                <th className="p-6">Status</th>
                            </tr>
                        </thead>
                        {/* <tbody className="divide-y divide-slate-100">
              {orders?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-slate-400 italic">No orders yet. Share your link to start selling!</td>
                </tr>
              ) : (
                orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <p className="font-bold text-slate-900">{order.customer_name}</p>
                      <p className="text-xs text-slate-500">{order.customer_phone}</p>
                    </td>
                    <td className="p-6 text-sm text-slate-600">{order.delivery_location}</td>
                    <td className="p-6 font-black text-slate-900">Ksh {order.amount}</td>
                    <td className="p-6">
                      <a 
                        href={order.receipt_url} 
                        target="_blank" 
                        className="inline-flex items-center gap-2 text-blue-600 font-bold text-sm hover:underline"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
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
            </tbody> */}
                        <OrderList initialOrders={orders || []} />
                    </table>
                </div>
            </div>
        </div>
    )
}