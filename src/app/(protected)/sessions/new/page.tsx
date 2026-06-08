import Link from 'next/link'
import NewSessionForm from '@/components/sessions/NewSessionForm'
import type { Sport } from '@/types'

interface NewSessionPageProps {
  searchParams: Promise<{ location?: string; sport?: string }>
}

export default async function NewSessionPage({
  searchParams,
}: NewSessionPageProps) {
  const { location, sport } = await searchParams

  // Only accept a valid sport value from the URL; otherwise let the form default.
  const initialSport: Sport | undefined =
    sport === 'tennis' || sport === 'pickleball' ? sport : undefined

  return (
    <main className="mx-auto max-w-lg px-4 py-8">
      {/* Back link */}
      <Link
        href="/sessions"
        className="mb-4 inline-flex items-center text-sm font-medium text-blue-600 transition hover:text-blue-700"
      >
        ← Back to sessions
      </Link>

      {/* Heading */}
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Create New Session</h1>

      {/* Form */}
      <NewSessionForm
        initialLocation={location ?? ''}
        initialSport={initialSport}
      />
    </main>
  )
}
