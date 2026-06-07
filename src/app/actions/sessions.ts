'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { validateSessionInputs } from '@/lib/validation'

/**
 * Creates a new session and automatically adds the creator as the first participant.
 * Validates that the scheduled time is in the future and max_players is between 2 and 10.
 * Returns { error } on validation or database failure, { success: true } on success.
 * Satisfies Requirements 4.1, 4.2, 4.3, 4.4, 4.5.
 */
export async function createSession(
  formData: FormData
): Promise<{ error: string } | { success: true }> {
  const sport = (formData.get('sport') as string | null)?.trim() ?? ''
  const title = (formData.get('title') as string | null)?.trim() ?? ''
  const locationName = (formData.get('locationName') as string | null)?.trim() ?? ''
  const scheduledAtRaw = (formData.get('scheduledAt') as string | null)?.trim() ?? ''
  const maxPlayersRaw = formData.get('maxPlayers')
  const description = (formData.get('description') as string | null)?.trim() ?? ''

  // Validate title is non-empty
  if (!title) {
    return { error: 'Session title is required.' }
  }

  // Validate location is non-empty
  if (!locationName) {
    return { error: 'Location is required.' }
  }

  // Parse and validate scheduledAt
  const scheduledAt = new Date(scheduledAtRaw)
  if (isNaN(scheduledAt.getTime())) {
    return { error: 'A valid date and time is required.' }
  }

  // Parse max_players
  const maxPlayers = Number(maxPlayersRaw)
  if (!Number.isInteger(maxPlayers)) {
    return { error: 'Maximum players must be a whole number.' }
  }

  // Validate scheduled time and max_players using shared utility
  const validationError = validateSessionInputs(scheduledAt, maxPlayers)
  if (validationError) {
    return { error: validationError }
  }

  const supabase = await createClient()

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to create a session.' }
  }

  // Insert the new session
  const { data: session, error: insertError } = await supabase
    .from('sessions')
    .insert({
      creator_id: user.id,
      sport,
      title,
      location_name: locationName,
      description,
      scheduled_at: scheduledAt.toISOString(),
      max_players: maxPlayers,
    })
    .select('id')
    .single()

  if (insertError || !session) {
    return { error: 'Failed to create session. Please try again.' }
  }

  // Add the creator as the first participant
  const { error: participantError } = await supabase
    .from('session_participants')
    .insert({
      session_id: session.id,
      user_id: user.id,
    })

  if (participantError) {
    return { error: 'Session created but failed to add you as a participant.' }
  }

  revalidatePath('/sessions')
  return { success: true }
}

/**
 * Adds the authenticated user to a session's participant list.
 * Returns an error if the session is full or the user has already joined.
 * Satisfies Requirements 5.2, 5.3, 5.4.
 */
export async function joinSession(
  sessionId: string
): Promise<{ error: string } | { success: true }> {
  const supabase = await createClient()

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to join a session.' }
  }

  // Fetch current participant count
  const { count, error: countError } = await supabase
    .from('session_participants')
    .select('*', { count: 'exact', head: true })
    .eq('session_id', sessionId)

  if (countError) {
    return { error: 'Failed to check session capacity. Please try again.' }
  }

  // Fetch max_players for the session
  const { data: sessionData, error: sessionError } = await supabase
    .from('sessions')
    .select('max_players')
    .eq('id', sessionId)
    .single()

  if (sessionError || !sessionData) {
    return { error: 'Session not found.' }
  }

  // Check if session is full
  if ((count ?? 0) >= sessionData.max_players) {
    return { error: 'This session is full.' }
  }

  // Check if user already joined
  const { data: existing, error: existingError } = await supabase
    .from('session_participants')
    .select('user_id')
    .eq('session_id', sessionId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existingError) {
    return { error: 'Failed to verify participation status. Please try again.' }
  }

  if (existing) {
    return { error: 'You have already joined this session.' }
  }

  // Insert the user as a participant
  const { error: insertError } = await supabase
    .from('session_participants')
    .insert({
      session_id: sessionId,
      user_id: user.id,
    })

  if (insertError) {
    return { error: 'Failed to join session. Please try again.' }
  }

  revalidatePath('/sessions')
  return { success: true }
}

/**
 * Removes the authenticated user from a session's participant list.
 * Satisfies Requirements 5.5.
 */
export async function leaveSession(
  sessionId: string
): Promise<{ error: string } | { success: true }> {
  const supabase = await createClient()

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to leave a session.' }
  }

  // Delete the participant record
  const { error: deleteError } = await supabase
    .from('session_participants')
    .delete()
    .eq('session_id', sessionId)
    .eq('user_id', user.id)

  if (deleteError) {
    return { error: 'Failed to leave session. Please try again.' }
  }

  revalidatePath('/sessions')
  return { success: true }
}
