'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/actions/auth'

interface NavigationProps {
  displayName: string
}

const navLinks = [
  { label: 'Feed', href: '/feed' },
  { label: 'Sessions', href: '/sessions' },
  { label: 'Courts', href: '/courts' },
  { label: 'Match', href: '/match' },
  { label: 'Profile', href: '/profile' },
]

export default function Navigation({ displayName }: NavigationProps) {
  const pathname = usePathname()

  return (
    <nav className="bg-green-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/feed"
            className="text-xl font-bold tracking-tight hover:text-green-200 transition-colors"
          >
            🎾 CourtConnect
          </Link>

          {/* Nav links */}
          <div className="hidden sm:flex items-center gap-6">
            {navLinks.map(({ label, href }) => {
              const isActive = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm transition-colors hover:text-green-200 ${
                    isActive
                      ? 'font-bold underline underline-offset-4 text-white'
                      : 'text-green-100'
                  }`}
                >
                  {label}
                </Link>
              )
            })}
          </div>

          {/* User info + logout */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-green-100 hidden sm:block">
              👤 {displayName}
            </span>
            <form action={logout}>
              <button
                type="submit"
                className="text-sm bg-green-700 hover:bg-green-600 text-white px-3 py-1.5 rounded-md transition-colors"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  )
}
