import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { submitOrder } from '../actions'

export default async function PublicOrderPage({ params }: { params: Promise<{ seller_id: string }> }) {
  const { seller_id } = await params



  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        <h1 className="text-2xl font-black text-slate-900 mb-2">Wasilisha Order</h1>
        <p className="text-slate-500 mb-8 text-sm">Fill in your details and upload the M-Pesa message screenshot.</p>

        <form action={submitOrder} className="space-y-4">
          <input type="hidden" name="seller_id" value={seller_id} />

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">Your Full Name</label>
            <input name="customer_name" required className="w-full p-3 border-2 border-slate-100 rounded-xl mt-1 focus:border-blue-600 outline-none text-black" />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">Phone Number (M-Pesa)</label>
            <input name="customer_phone" required className="w-full p-3 border-2 border-slate-100 rounded-xl mt-1 focus:border-blue-600 outline-none text-black" />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Email Address</label>
            <input
              type="email"
              name="customer_email"
              required
              placeholder="customer@example.com"
              className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:border-slate-900 outline-none transition-all text-black"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">Delivery Location (Building/Hse No)</label>
            <input name="delivery_location" required className="w-full p-3 border-2 border-slate-100 rounded-xl mt-1 focus:border-blue-600 outline-none text-black" />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">Amount Paid (Ksh)</label>
            <input name="amount" type="number" required className="w-full p-3 border-2 border-slate-100 rounded-xl mt-1 focus:border-blue-600 outline-none text-black" />
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-400">M-Pesa Screenshot</label>
            <input name="receipt" type="file" accept="image/*" required className="w-full mt-1 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          </div>

          <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-transform mt-4">
            Complete Order
          </button>
        </form>
      </div>
    </div>
  )
}