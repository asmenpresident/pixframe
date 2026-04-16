import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import PostCard from "@/components/PostCard";
import type { Post } from "@/lib/types";

export const revalidate = 0;

export default async function FeedPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const { data: posts } = await supabase
    .from("posts")
    .select(`
      *,
      profiles (id, username, avatar_url, full_name),
      likes (id, user_id),
      comments (id)
    `)
    .order("created_at", { ascending: false })
    .limit(30);

  const enrichedPosts: Post[] = (posts ?? []).map((post) => ({
    ...post,
    likes_count: post.likes?.length ?? 0,
    comments_count: post.comments?.length ?? 0,
    user_has_liked: post.likes?.some((l: { user_id: string }) => l.user_id === user?.id) ?? false,
  }));

  return (
    <div className="min-h-screen bg-white">
      <Header user={user} />
      <main className="max-w-[470px] mx-auto px-0 pt-16 pb-20">
        {enrichedPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-32 px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-apple-light-gray flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-apple-gray">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
            <p className="text-[17px] font-semibold text-black mb-1">No posts yet</p>
            <p className="text-sm text-apple-gray">
              {user ? "Be the first to share a moment." : "Sign in to start sharing."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-apple-separator">
            {enrichedPosts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={user?.id} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
