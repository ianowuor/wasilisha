export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        <h1 className="text-3xl font-black text-slate-900 mb-2">Order Submitted!</h1>
        <p className="text-slate-600">The seller has received your M-Pesa proof and is processing your delivery.</p>
        <p className="mt-8 text-sm text-slate-400 font-medium">You can now close this window.</p>
      </div>
    </div>
  )
}