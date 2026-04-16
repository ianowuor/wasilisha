'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server' // Ensure this path is correct

export async function signup(formData: FormData) {
  // CRITICAL: You must await the client creation
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  // Now 'supabase' is defined and has the 'auth' property
  const { error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) {
    console.error(error)
    return redirect('/login?message=Could not create user')
  }

  revalidatePath('/', 'layout')
  return redirect('/dashboard?message=Check email to confirm registration')
}

export async function login(formData: FormData) {
  // CRITICAL: Await here too
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return redirect('/login?message=Could not authenticate user')
  }

  revalidatePath('/', 'layout')
  return redirect('/dashboard')
}