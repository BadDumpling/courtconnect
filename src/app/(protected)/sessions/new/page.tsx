import Link from 'next/link'
import NewSessionForm from '@/components/sessions/NewSessionForm'

export default function NewSessionPage() {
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
      <NewSessionForm />
    </main>
  )
}
