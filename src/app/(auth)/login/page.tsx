import Link from 'next/link'
import AuthForm from '@/components/AuthForm'

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-xl px-8 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="mt-2 text-sm text-gray-500">
            Sign in to your tennis &amp; pickleball account.
          </p>
        </div>

        {/* Auth form */}
        <AuthForm mode="login" />

        {/* Link to register */}
        <p className="mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-medium text-green-600 hover:text-green-700 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
