'use client'

import { useState, useTransition } from 'react'
import { createPost } from '@/app/actions/posts'
import { validatePostBody } from '@/lib/validation'

const MAX_CHARS = 500

export default function NewPostForm() {
  const [body, setBody] = useState('')
  const [bodyError, setBodyError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  // formKey is bumped after a successful post to reset the textarea
  const [formKey, setFormKey] = useState(0)
  const [isPending, startTransition] = useTransition()

  const charCount = body.length
  const isOverLimit = charCount > MAX_CHARS

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError(null)

    const error = validatePostBody(body)
    if (error) {
      setBodyError(error)
      return
    }
    setBodyError(null)

    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await createPost(formData)
      if ('error' in result) {
        setServerError(result.error)
      } else {
        // Clear the textarea by resetting controlled state and remounting
        setBody('')
        setFormKey((k) => k + 1)
      }
    })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-800">
        Share something with the community
      </h2>

      <form key={formKey} onSubmit={handleSubmit} noValidate className="space-y-3">
        {/* Textarea */}
        <div>
          <label htmlFor="body" className="sr-only">
            Post body
          </label>
          <textarea
            id="body"
            name="body"
            rows={4}
            placeholder="What's on your mind? Share a tip, ask a question, or post a match update…"
            value={body}
            onChange={(e) => {
              setBody(e.target.value)
              // Clear inline error as soon as the user starts fixing the input
              if (bodyError) setBodyError(null)
            }}
            disabled={isPending}
            maxLength={MAX_CHARS + 50} // soft guard; hard limit enforced on submit
            className={`w-full resize-none rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-green-500 disabled:opacity-50 ${
              bodyError
                ? 'border-red-400 bg-red-50 focus:ring-red-400'
                : 'border-gray-300 bg-white focus:border-green-500'
            }`}
            aria-describedby={bodyError ? 'body-error' : 'body-counter'}
            aria-invalid={!!bodyError}
          />

          {/* Character counter */}
          <p
            id="body-counter"
            className={`mt-1 text-right text-xs ${
              isOverLimit ? 'text-red-600' : 'text-gray-400'
            }`}
            aria-live="polite"
          >
            {charCount} / {MAX_CHARS}
          </p>

          {/* Inline validation error */}
          {bodyError && (
            <p id="body-error" className="mt-1 text-xs text-red-600" role="alert">
              {bodyError}
            </p>
          )}
        </div>

        {/* Server error */}
        {serverError && (
          <div
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {serverError}
          </div>
        )}

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending || isOverLimit}
            className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
