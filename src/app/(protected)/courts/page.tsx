import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CourtsMapLoader from '@/components/courts/CourtsMapLoader'
import type { Court } from '@/types'

export default async function CourtsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: courts } = await supabase.from('courts').select('*')

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Courts</h1>
      <CourtsMapLoader courts={(courts as Court[]) ?? []} />
    </main>
  )
}
