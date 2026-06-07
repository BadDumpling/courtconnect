import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import NewPostForm from '@/components/feed/NewPostForm'
import PostCard from '@/components/feed/PostCard'
import type { PostWithAuthor } from '@/types'

export default async function FeedPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: rawPosts } = await supabase
    .from('posts')
    .select('*, profiles(display_name)')
    .order('created_at', { ascending: false })

  // Flatten the nested profiles join into the PostWithAuthor shape
  const posts: PostWithAuthor[] = (rawPosts ?? []).map((post) => ({
    id: post.id,
    author_id: post.author_id,
    body: post.body,
    created_at: post.created_at,
    author_display_name:
      (post.profiles as { display_name: string } | null)?.display_name ?? 'Unknown',
  }))

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Community Feed</h1>

      <div className="mb-6">
        <NewPostForm />
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">
            No posts yet. Be the first to share something!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} currentUserId={user.id} />
          ))}
        </div>
      )}
    </main>
  )
}
