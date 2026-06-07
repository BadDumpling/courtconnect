import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Middleware that runs on every matching request.
 *
 * Responsibilities:
 * 1. Refresh the Supabase JWT token by calling supabase.auth.getUser()
 *    so the session cookie stays valid across Server Components and Actions.
 * 2. Redirect unauthenticated users to /login when they access protected routes.
 * 3. Redirect already-authenticated users away from /login and /register to /feed.
 *
 * Requirements: 2.4, 9.1
 */
export async function middleware(request: NextRequest) {
  // Start with a response that passes the request through unchanged.
  // We may swap this out for a redirect below.
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Write cookies to the outgoing request (so downstream code sees them)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          // Re-create the response so it carries the updated cookies back to
          // the browser (required for token refresh to persist).
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not add any logic between createServerClient and
  // supabase.auth.getUser(). A subtle bug can occur if you do.
  //
  // getUser() both validates and refreshes the session token.
  // Skipping it means expired tokens are never refreshed and users
  // get silently logged out.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Auth routes: /login and /register
  const isAuthRoute =
    pathname.startsWith('/login') || pathname.startsWith('/register')

  // If the user is authenticated and tries to visit /login or /register,
  // send them to the feed instead.
  if (user && isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/feed'
    return NextResponse.redirect(url)
  }

  // If the user is NOT authenticated and is trying to access a protected
  // route (i.e., anything that isn't an auth route or the root), redirect
  // them to /login.
  //
  // Protected routes in this app live under /(protected)/ in the file
  // system, but the URL paths are flat: /feed, /sessions, /courts,
  // /match, /profile, etc.
  if (!user && !isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Return the (potentially cookie-refreshed) response for all other cases.
  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static  (static assets)
     * - _next/image   (image optimisation)
     * - favicon.ico   (browser favicon)
     * - api routes    (Next.js Route Handlers)
     *
     * Using a negative lookahead so we don't run middleware on
     * files that never need auth.
     */
    '/((?!_next/static|_next/image|favicon.ico|api/).*)',
  ],
}
