import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

serve(async (req) => {
  try {
    const { record, old_record } = await req.json()

    // Only fire if status changed
    if (record.status === old_record?.status) {
      return new Response('No status change', { status: 200 })
    }

    // Safety check: Make sure we have an email
    if (!record.customer_email) {
      console.error("Missing customer email for order:", record.id)
      return new Response('Missing email', { status: 400 })
    }

    const subject = record.status === 'paid' ? "Payment Confirmed! ✅" : "Order Dispatched! 🚚"
    const message = record.status === 'paid' 
      ? `Hi ${record.customer_name}, we've received your payment of Ksh ${record.amount}. We are now preparing your order.` 
      : `Hi ${record.customer_name}, your order is on the way to ${record.delivery_location}!`

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'Wasilisha <onboarding@resend.dev>', // Keep as onboarding@resend.dev for testing
        to: [record.customer_email],
        subject: subject,
        html: `
          <div style="font-family: sans-serif; border: 4px solid #0f172a; padding: 20px; border-radius: 20px;">
            <h2 style="font-style: italic; font-weight: 900; letter-spacing: -1px;">WASILISHA UPDATE</h2>
            <p style="font-size: 16px; color: #334155;">${message}</p>
            <div style="background: #f8fafc; padding: 15px; border-radius: 12px; margin-top: 20px;">
              <p style="margin: 0; font-size: 12px; font-weight: bold; color: #94a3b8; text-transform: uppercase;">Order Amount</p>
              <p style="margin: 0; font-size: 18px; font-weight: 900;">Ksh ${record.amount.toLocaleString()}</p>
            </div>
          </div>
        `,
      }),
    })

    const result = await response.json()
    return new Response(JSON.stringify(result), { 
      status: 200,
      headers: { 'Content-Type': 'application/json' } 
    })

  } catch (error) {
    console.error("Function Error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' } 
    })
  }
})