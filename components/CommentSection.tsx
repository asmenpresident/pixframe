"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Comment } from "@/lib/types";

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  currentUserId?: string;
}

export default function CommentSection({ postId, comments: initial, currentUserId }: CommentSectionProps) {
  const router = useRouter();
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    if (!currentUserId) { router.push("/auth/login"); return; }
    setLoading(true);

    const supabase = createClient();
    const { data } = await supabase
      .from("comments")
      .insert({ post_id: postId, user_id: currentUserId, content: text.trim() })
      .select("*, profiles(id, username, avatar_url)")
      .single();

    if (data) {
      setComments((prev) => [...prev, data as Comment]);
      setText("");
    }
    setLoading(false);
  }

  return (
    <div className="px-4 mt-3 border-t border-apple-separator">
      {comments.length > 0 && (
        <ul className="py-3 space-y-2">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-2 text-[13px]">
              <Link href={`/profile/${c.profiles?.username}`} className="flex-shrink-0">
                <div className="relative w-7 h-7 rounded-full overflow-hidden bg-apple-light-gray">
                  {c.profiles?.avatar_url ? (
                    <Image src={c.profiles.avatar_url} alt="" fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-semibold text-apple-gray">
                      {c.profiles?.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
              </Link>
              <p className="leading-snug pt-0.5">
                <Link href={`/profile/${c.profiles?.username}`} className="font-semibold mr-1">{c.profiles?.username}</Link>
                {c.content}
              </p>
            </li>
          ))}
        </ul>
      )}

      {currentUserId && (
        <form onSubmit={handleSubmit} className="flex items-center gap-2 py-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment…"
            className="flex-1 text-sm outline-none placeholder-apple-gray"
            maxLength={300}
          />
          <button
            type="submit"
            disabled={!text.trim() || loading}
            className="text-apple-blue text-sm font-semibold disabled:opacity-40"
          >
            Post
          </button>
        </form>
      )}
    </div>
  );
}
