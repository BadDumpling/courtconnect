'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '@/lib/validation'

/**
 * Registers a new user with email, password, and display name.
 * Validates all inputs before calling Supabase, and redirects to
 * /profile on success.
 */
export async function register(
  formData: FormData
): Promise<{ error: string } | never> {
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''
  const displayName = (formData.get('displayName') as string | null)?.trim() ?? ''

  // Validate display name
  const displayNameError = validateDisplayName(displayName)
  if (displayNameError) {
    return { error: displayNameError }
  }

  // Validate email
  const emailError = validateEmail(email)
  if (emailError) {
    return { error: emailError }
  }

  // Validate password
  const passwordError = validatePassword(password)
  if (passwordError) {
    return { error: passwordError }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
      },
    },
  })

  if (error) {
    // Map Supabase errors to user-friendly messages
    if (error.message.toLowerCase().includes('already registered') ||
        error.message.toLowerCase().includes('user already exists') ||
        error.message.toLowerCase().includes('email address is already')) {
      return { error: 'An account with this email address already exists.' }
    }
    if (error.message.toLowerCase().includes('invalid email')) {
      return { error: 'Please enter a valid email address.' }
    }
    if (error.message.toLowerCase().includes('weak password') ||
        error.message.toLowerCase().includes('password should')) {
      return { error: 'Password does not meet the minimum requirements.' }
    }
    return { error: 'Registration failed. Please try again.' }
  }

  redirect('/profile')
}

/**
 * Logs in an existing user with email and password.
 * Returns a generic error message on failure to avoid leaking
 * account existence information. Redirects to /feed on success.
 */
export async function login(
  formData: FormData
): Promise<{ error: string } | never> {
  const email = (formData.get('email') as string | null)?.trim() ?? ''
  const password = (formData.get('password') as string | null) ?? ''

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: 'Invalid email or password.' }
  }

  redirect('/feed')
}

/**
 * Signs out the current user and redirects to the login page.
 */
export async function logout(): Promise<never> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
