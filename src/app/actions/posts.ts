'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { validatePostBody } from '@/lib/validation'

/**
 * Creates a new community feed post for the authenticated user.
 * Validates the post body (1–500 trimmed chars) before inserting.
 * Revalidates the /feed page cache on success.
 * Satisfies Requirements 6.2, 6.3.
 */
export async function createPost(
  formData: FormData
): Promise<{ error: string } | { success: true }> {
  const body = (formData.get('body') as string | null) ?? ''

  // Validate post body (trims internally)
  const bodyError = validatePostBody(body)
  if (bodyError) {
    return { error: bodyError }
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to create a post.' }
  }

  const { error } = await supabase
    .from('posts')
    .insert({ author_id: user.id, body: body.trim() })

  if (error) {
    return { error: 'Failed to create post. Please try again.' }
  }

  revalidatePath('/feed')
  return { success: true }
}

/**
 * Deletes a post by ID for the authenticated user.
 * Row-Level Security enforces that only the post's author can delete it.
 * Revalidates the /feed page cache on success.
 * Satisfies Requirements 6.5, 6.6.
 */
export async function deletePost(
  postId: string
): Promise<{ error: string } | { success: true }> {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: 'You must be logged in to delete a post.' }
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)

  if (error) {
    return { error: 'You are not authorized to delete this post.' }
  }

  revalidatePath('/feed')
  return { success: true }
}
