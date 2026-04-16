import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import OrderList from './OrderList'
import CopyButton from '@/components/CopyButton'

export default async function Dashboard() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

    const publicOrderLink = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/order/${user.id}`

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-10 text-slate-900">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter">Dashboard</h1>
                        <p className="text-slate-500 font-medium">Verify your M-Pesa payments in real-time.</p>
                    </div>

                    <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 flex flex-col gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Share Order Link</span>
                        <div className="flex gap-2">
                            <code className="bg-slate-50 px-3 py-2 rounded-xl text-xs border border-slate-100 flex-1 truncate max-w-[200px]">
                                {publicOrderLink}
                            </code>
                            <CopyButton text={publicOrderLink} />
                        </div>
                    </div>
                </header>

                {/* No table tags here. OrderList handles its own container. */}
                <OrderList initialOrders={orders || []} />
            </div>
        </div>
    )
}