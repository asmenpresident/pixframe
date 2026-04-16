"use client";

import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/types";
import LikeButton from "./LikeButton";
import { MessageCircle } from "lucide-react";

interface PostCardProps {
  post: Post;
  currentUserId?: string;
}

export default function PostCard({ post, currentUserId }: PostCardProps) {
  return (
    <article className="bg-white">
      {/* Author row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <Link href={`/profile/${post.profiles?.username}`}>
          <div className="relative w-8 h-8 rounded-full overflow-hidden bg-apple-light-gray flex-shrink-0">
            {post.profiles?.avatar_url ? (
              <Image src={post.profiles.avatar_url} alt="" fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-apple-gray">
                {post.profiles?.username?.[0]?.toUpperCase()}
              </div>
            )}
          </div>
        </Link>
        <Link href={`/profile/${post.profiles?.username}`} className="font-semibold text-[13px] hover:opacity-70 transition-opacity">
          {post.profiles?.username}
        </Link>
        <span className="ml-auto text-[11px] text-apple-gray">
          {new Date(post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      </div>

      {/* Image */}
      <Link href={`/post/${post.id}`}>
        <div className="relative w-full aspect-square bg-apple-light-gray">
          <Image
            src={post.image_url}
            alt={post.caption ?? ""}
            fill
            className="object-cover"
            sizes="470px"
          />
        </div>
      </Link>

      {/* Actions */}
      <div className="px-4 pt-2 pb-3">
        <div className="flex items-center gap-3 mb-2">
          <LikeButton
            postId={post.id}
            initialLiked={post.user_has_liked ?? false}
            initialCount={post.likes_count ?? 0}
            currentUserId={currentUserId}
          />
          <Link href={`/post/${post.id}`} className="flex items-center gap-1 text-apple-gray hover:opacity-60 transition-opacity">
            <MessageCircle size={22} strokeWidth={1.5} />
            {(post.comments_count ?? 0) > 0 && (
              <span className="text-[13px] text-black font-medium">{post.comments_count}</span>
            )}
          </Link>
        </div>

        {post.caption && (
          <p className="text-[13px] leading-snug">
            <Link href={`/profile/${post.profiles?.username}`} className="font-semibold mr-1">
              {post.profiles?.username}
            </Link>
            <span className="text-black">{post.caption}</span>
          </p>
        )}
      </div>
    </article>
  );
}
