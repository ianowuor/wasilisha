'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function submitOrder(formData: FormData) {
  const supabase = await createClient()
  
  const sellerId = formData.get('seller_id') as string
  const customerName = formData.get('customer_name') as string
  const customerPhone = formData.get('customer_phone') as string
  const customerEmail = formData.get('customer_email') as string
  const deliveryLocation = formData.get('delivery_location') as string
  const amount = formData.get('amount') as string
  const receiptFile = formData.get('receipt') as File

  if (!receiptFile || receiptFile.size === 0) {
    throw new Error("M-Pesa receipt is required")
  }

  // 1. Upload the image to Supabase Storage
  const fileExt = receiptFile.name.split('.').pop()
  const fileName = `${Math.random()}-${Date.now()}.${fileExt}`
  const filePath = `${fileName}`

  const { error: uploadError } = await supabase.storage
    .from('receipts')
    .upload(filePath, receiptFile)

  if (uploadError) {
    console.error('Upload error:', uploadError)
    throw new Error("Failed to upload receipt")
  }

  // 2. Get the public URL for the uploaded file
  const { data: { publicUrl } } = supabase.storage
    .from('receipts')
    .getPublicUrl(filePath)

  // 3. Save the order to the database
  const { error: dbError } = await supabase
    .from('orders')
    .insert([
      {
        seller_id: sellerId,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        delivery_location: deliveryLocation,
        amount: parseFloat(amount),
        receipt_url: publicUrl,
        status: 'pending'
      }
    ])

  if (dbError) {
    console.error('DB error:', dbError)
    throw new Error("Failed to save order")
  }

  // 4. Redirect to a simple success page
  redirect(`/order/success`)
}