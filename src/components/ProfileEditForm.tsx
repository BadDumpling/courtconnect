'use client'

import { useState, useTransition } from 'react'
import { updateProfile } from '@/app/actions/profile'
import { validateDisplayName } from '@/lib/validation'
import type { Sport } from '@/types'

interface ProfileEditFormProps {
  initialDisplayName: string
  initialBio: string
  initialSkillLevel: string | null
  initialSports: string[]
}

interface FieldErrors {
  displayName?: string
}

const SPORTS: Sport[] = ['tennis', 'pickleball']

export default function ProfileEditForm({
  initialDisplayName,
  initialBio,
  initialSkillLevel,
  initialSports,
}: ProfileEditFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError(null)
    setSuccessMessage(null)

    const formData = new FormData(e.currentTarget)

    // Client-side validation for display name (Requirement 3.3)
    const displayName = (formData.get('displayName') as string | null)?.trim() ?? ''
    const displayNameError = validateDisplayName(displayName)
    if (displayNameError) {
      setFieldErrors({ displayName: displayNameError })
      return
    }

    setFieldErrors({})

    startTransition(async () => {
      const result = await updateProfile(formData)
      if ('error' in result) {
        setServerError(result.error)
      } else {
        setSuccessMessage('Profile updated!')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Display name */}
      <div>
        <label
          htmlFor="displayName"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Display name <span aria-hidden="true" className="text-red-500">*</span>
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          autoComplete="nickname"
          required
          minLength={2}
          maxLength={50}
          defaultValue={initialDisplayName}
          disabled={isPending}
          className={`w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-green-500 disabled:opacity-50 ${
            fieldErrors.displayName
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : 'border-gray-300 bg-white focus:border-green-500'
          }`}
          aria-describedby={fieldErrors.displayName ? 'displayName-error' : undefined}
          aria-invalid={!!fieldErrors.displayName}
        />
        {fieldErrors.displayName && (
          <p id="displayName-error" className="mt-1 text-xs text-red-600" role="alert">
            {fieldErrors.displayName}
          </p>
        )}
      </div>

      {/* Bio */}
      <div>
        <label
          htmlFor="bio"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Bio <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={initialBio}
          disabled={isPending}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        />
      </div>

      {/* Skill level */}
      <div>
        <label
          htmlFor="skillLevel"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Skill level
        </label>
        <select
          id="skillLevel"
          name="skillLevel"
          defaultValue={initialSkillLevel ?? ''}
          disabled={isPending}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500 disabled:opacity-50"
        >
          <option value="">Select skill level</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {/* Sports checkboxes */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-2">
          Sports
        </legend>
        <div className="flex gap-6">
          {SPORTS.map((sport) => (
            <label key={sport} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="sports"
                value={sport}
                defaultChecked={initialSports.includes(sport)}
                disabled={isPending}
                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500 disabled:opacity-50"
              />
              <span className="text-sm text-gray-700 capitalize">{sport}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Server error */}
      {serverError && (
        <div
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div
          className="rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-700"
          role="status"
        >
          {successMessage}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  )
}
