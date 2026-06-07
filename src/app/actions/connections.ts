'use server'

import { createClient } from '@/lib/supabase/server'

/**
 * Sends a connection request from the authenticated user to the given target player.
 * Guards against self-connection and duplicate requests.
 * Satisfies Requirements 8.5.
 */
export async function connectWithPlayer(
  targetId: string
): Promise<{ error: string } | { success: true; message: string }> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to connect with a player.' }
  }

  // Guard: cannot connect with yourself
  if (targetId === user.id) {
    return { error: 'You cannot connect with yourself.' }
  }

  const { error } = await supabase
    .from('connections')
    .insert({ requester_id: user.id, target_id: targetId })

  if (error) {
    // Unique constraint violation — request already exists
    if (error.code === '23505') {
      return { error: 'You have already sent a connection request to this player.' }
    }
    // RLS or other database error
    return { error: 'Failed to send connection request.' }
  }

  return { success: true, message: 'Connection request sent!' }
}
