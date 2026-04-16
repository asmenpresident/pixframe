import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import LikeButton from "@/components/LikeButton";
import CommentSection from "@/components/CommentSection";
import type { Post } from "@/lib/types";

export const revalidate = 0;

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const { data: post } = await supabase
    .from("posts")
    .select(`
      *,
      profiles (id, username, avatar_url),
      likes (id, user_id),
      comments (
        id, content, created_at,
        profiles (id, username, avatar_url)
      )
    `)
    .eq("id", id)
    .single();

  if (!post) notFound();

  const enriched: Post = {
    ...post,
    likes_count: post.likes?.length ?? 0,
    comments_count: post.comments?.length ?? 0,
    user_has_liked: post.likes?.some((l: { user_id: string }) => l.user_id === user?.id) ?? false,
  };

  return (
    <div className="min-h-screen bg-white">
      <Header user={user} />
      <main className="max-w-[470px] mx-auto pt-16 pb-20">
        {/* Author */}
        <div className="flex items-center gap-3 px-4 py-3">
          <Link href={`/profile/${post.profiles?.username}`}>
            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-apple-light-gray">
              {post.profiles?.avatar_url ? (
                <Image src={post.profiles.avatar_url} alt="" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-apple-gray">
                  {post.profiles?.username?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
          </Link>
          <Link href={`/profile/${post.profiles?.username}`} className="font-semibold text-sm hover:opacity-70 transition-opacity">
            {post.profiles?.username}
          </Link>
        </div>

        {/* Image */}
        <div className="relative w-full aspect-square bg-apple-light-gray">
          <Image src={post.image_url} alt={post.caption ?? ""} fill className="object-cover" />
        </div>

        {/* Actions */}
        <div className="px-4 pt-3">
          <LikeButton
            postId={post.id}
            initialLiked={enriched.user_has_liked ?? false}
            initialCount={enriched.likes_count ?? 0}
            currentUserId={user?.id}
          />

          {post.caption && (
            <p className="text-sm mt-2">
              <Link href={`/profile/${post.profiles?.username}`} className="font-semibold mr-1">
                {post.profiles?.username}
              </Link>
              {post.caption}
            </p>
          )}

          <p className="text-xs text-apple-gray mt-2">
            {new Date(post.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Comments */}
        <CommentSection
          postId={post.id}
          comments={post.comments ?? []}
          currentUserId={user?.id}
        />
      </main>
    </div>
  );
}
