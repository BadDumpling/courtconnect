'use client'

import { useState, useTransition } from 'react'
import { register, login } from '@/app/actions/auth'
import { validateEmail, validatePassword, validateDisplayName } from '@/lib/validation'

interface AuthFormProps {
  mode: 'login' | 'register'
}

interface FieldErrors {
  email?: string
  password?: string
  displayName?: string
}

export default function AuthForm({ mode }: AuthFormProps) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const isRegister = mode === 'register'

  function validateForm(formData: FormData): FieldErrors {
    const errors: FieldErrors = {}

    const email = (formData.get('email') as string | null)?.trim() ?? ''
    const password = (formData.get('password') as string | null) ?? ''

    const emailError = validateEmail(email)
    if (emailError) errors.email = emailError

    const passwordError = validatePassword(password)
    if (passwordError) errors.password = passwordError

    if (isRegister) {
      const displayName = (formData.get('displayName') as string | null)?.trim() ?? ''
      const displayNameError = validateDisplayName(displayName)
      if (displayNameError) errors.displayName = displayNameError
    }

    return errors
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setServerError(null)

    const formData = new FormData(e.currentTarget)
    const errors = validateForm(formData)

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})

    startTransition(async () => {
      const action = isRegister ? register : login
      const result = await action(formData)
      // If we get here, the Server Action returned an error object
      // (successful actions redirect away and never return)
      if (result && 'error' in result) {
        setServerError(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Email field */}
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isPending}
          className={`w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-green-500 disabled:opacity-50 ${
            fieldErrors.email
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : 'border-gray-300 bg-white focus:border-green-500'
          }`}
          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          aria-invalid={!!fieldErrors.email}
        />
        {fieldErrors.email && (
          <p id="email-error" className="mt-1 text-xs text-red-600" role="alert">
            {fieldErrors.email}
          </p>
        )}
      </div>

      {/* Password field */}
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          required
          disabled={isPending}
          className={`w-full rounded-lg border px-3 py-2 text-sm shadow-sm outline-none transition focus:ring-2 focus:ring-green-500 disabled:opacity-50 ${
            fieldErrors.password
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : 'border-gray-300 bg-white focus:border-green-500'
          }`}
          aria-describedby={fieldErrors.password ? 'password-error' : undefined}
          aria-invalid={!!fieldErrors.password}
        />
        {fieldErrors.password && (
          <p id="password-error" className="mt-1 text-xs text-red-600" role="alert">
            {fieldErrors.password}
          </p>
        )}
      </div>

      {/* Display name field — register mode only */}
      {isRegister && (
        <div>
          <label
            htmlFor="displayName"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Display name
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="nickname"
            required
            minLength={2}
            maxLength={50}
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
      )}

      {/* Server-side / action error */}
      {serverError && (
        <div
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? isRegister
            ? 'Creating account…'
            : 'Signing in…'
          : isRegister
          ? 'Create account'
          : 'Sign in'}
      </button>
    </form>
  )
}
