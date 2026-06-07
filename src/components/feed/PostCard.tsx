'use client'

import { useState, useTransition } from 'react'
import { deletePost } from '@/app/actions/posts'
import { formatRelativeTime } from '@/lib/formatRelativeTime'

interface PostCardProps {
  post: {
    id: string
    author_id: string
    author_display_name: string
    body: string
    created_at: string
  }
  currentUserId: string
}

export default function PostCard({ post, currentUserId }: PostCardProps) {
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const isOwner = post.author_id === currentUserId

  function handleDelete() {
    setDeleteError(null)
    startTransition(async () => {
      const result = await deletePost(post.id)
      if ('error' in result) {
        setDeleteError(result.error)
      }
    })
  }

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header row: author + timestamp + delete button */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900">
            {post.author_display_name}
          </p>
          <p className="text-xs text-gray-400">
            {formatRelativeTime(post.created_at)}
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={isPending}
            aria-label="Delete post"
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {/* Trash icon (inline SVG, no extra dep) */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.808a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
                clipRule="evenodd"
              />
            </svg>
            {isPending ? 'Deleting…' : 'Delete'}
          </button>
        )}
      </div>

      {/* Post body */}
      <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-700">
        {post.body}
      </p>

      {/* Delete error */}
      {deleteError && (
        <p className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
          {deleteError}
        </p>
      )}
    </article>
  )
}
