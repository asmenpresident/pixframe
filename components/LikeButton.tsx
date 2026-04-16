"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface LikeButtonProps {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  currentUserId?: string;
}

export default function LikeButton({ postId, initialLiked, initialCount, currentUserId }: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!currentUserId) {
      router.push("/auth/login");
      return;
    }
    if (loading) return;
    setLoading(true);

    const supabase = createClient();

    if (liked) {
      await supabase.from("likes").delete().eq("user_id", currentUserId).eq("post_id", postId);
      setLiked(false);
      setCount((c) => c - 1);
    } else {
      await supabase.from("likes").insert({ user_id: currentUserId, post_id: postId });
      setLiked(true);
      setCount((c) => c + 1);
    }

    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-1 hover:opacity-60 transition-opacity"
      aria-label={liked ? "Unlike" : "Like"}
    >
      <Heart
        size={22}
        strokeWidth={1.5}
        className={liked ? "fill-red-500 stroke-red-500" : "stroke-black"}
      />
      {count > 0 && (
        <span className="text-[13px] font-medium text-black">{count}</span>
      )}
    </button>
  );
}
