'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { validateDisplayName } from '@/lib/validation'
import type { SkillLevel, Sport } from '@/types'

/**
 * Server Action to update the authenticated user's profile.
 * Validates displayName, then upserts display_name, bio, skill_level,
 * and sports into the profiles table.
 * Satisfies Requirements 3.2 and 3.3.
 */
export async function updateProfile(
  formData: FormData
): Promise<{ error: string } | { success: true }> {
  const displayName = (formData.get('displayName') as string | null)?.trim() ?? ''
  const bio = (formData.get('bio') as string | null)?.trim() ?? ''
  const skillLevel = (formData.get('skillLevel') as string | null) ?? null
  const sports = formData.getAll('sports') as Sport[]

  // Validate display name (Requirement 3.3)
  const displayNameError = validateDisplayName(displayName)
  if (displayNameError) {
    return { error: displayNameError }
  }

  const supabase = await createClient()

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to update your profile.' }
  }

  // Update the profiles row for this user (Requirement 3.2)
  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      display_name: displayName,
      bio,
      skill_level: (skillLevel as SkillLevel) || null,
      sports,
    })
    .eq('id', user.id)

  if (updateError) {
    return { error: 'Failed to update profile. Please try again.' }
  }

  revalidatePath('/profile')

  return { success: true }
}
