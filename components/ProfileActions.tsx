"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface ProfileActionsProps {
  profileId: string;
  currentUserId: string;
  isFollowing: boolean;
}

export default function ProfileActions({ profileId, currentUserId, isFollowing: initial }: ProfileActionsProps) {
  const [following, setFollowing] = useState(initial);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const supabase = createClient();

    if (following) {
      await supabase.from("follows").delete().eq("follower_id", currentUserId).eq("following_id", profileId);
      setFollowing(false);
    } else {
      await supabase.from("follows").insert({ follower_id: currentUserId, following_id: profileId });
      setFollowing(true);
    }

    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={following ? "btn-secondary w-full" : "btn-primary w-full"}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
