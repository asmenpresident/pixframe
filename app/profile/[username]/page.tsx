import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProfileActions from "@/components/ProfileActions";

export const revalidate = 0;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: { user: currentUser } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username.toLowerCase())
    .single();

  if (!profile) notFound();

  const [{ data: posts }, { count: followersCount }, { count: followingCount }, { data: followCheck }] =
    await Promise.all([
      supabase.from("posts").select("id, image_url, created_at").eq("user_id", profile.id).order("created_at", { ascending: false }),
      supabase.from("follows").select("*", { count: "exact", head: true }).eq("following_id", profile.id),
      supabase.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", profile.id),
      currentUser
        ? supabase.from("follows").select("follower_id").eq("follower_id", currentUser.id).eq("following_id", profile.id).single()
        : Promise.resolve({ data: null }),
    ]);

  const isFollowing = !!followCheck;
  const isOwner = currentUser?.id === profile.id;

  return (
    <div className="min-h-screen bg-white">
      <Header user={currentUser} />
      <main className="max-w-[470px] mx-auto px-4 pt-20 pb-20">
        {/* Profile header */}
        <div className="flex items-center gap-6 py-6">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-apple-light-gray flex-shrink-0">
            {profile.avatar_url ? (
              <Image src={profile.avatar_url} alt={profile.username} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-semibold text-apple-gray">
                {profile.username[0].toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-[17px] font-semibold">{profile.username}</h1>
            {profile.full_name && <p className="text-sm text-apple-gray">{profile.full_name}</p>}
            {profile.bio && <p className="text-sm mt-1">{profile.bio}</p>}
          </div>
        </div>

        {/* Stats */}
        <div className="flex border-y border-apple-separator py-4 mb-4">
          <div className="flex-1 text-center">
            <p className="text-[17px] font-semibold">{posts?.length ?? 0}</p>
            <p className="text-xs text-apple-gray mt-0.5">Posts</p>
          </div>
          <div className="flex-1 text-center border-x border-apple-separator">
            <p className="text-[17px] font-semibold">{followersCount ?? 0}</p>
            <p className="text-xs text-apple-gray mt-0.5">Followers</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[17px] font-semibold">{followingCount ?? 0}</p>
            <p className="text-xs text-apple-gray mt-0.5">Following</p>
          </div>
        </div>

        {/* Follow / Edit button */}
        {currentUser && (
          <div className="mb-6">
            {isOwner ? (
              <Link href="/settings" className="btn-secondary block text-center">
                Edit Profile
              </Link>
            ) : (
              <ProfileActions
                profileId={profile.id}
                currentUserId={currentUser.id}
                isFollowing={isFollowing}
              />
            )}
          </div>
        )}

        {/* Posts grid */}
        {posts && posts.length > 0 ? (
          <div className="grid grid-cols-3 gap-0.5">
            {posts.map((post) => (
              <Link key={post.id} href={`/post/${post.id}`} className="relative aspect-square block overflow-hidden bg-apple-light-gray">
                <Image src={post.image_url} alt="" fill className="object-cover hover:opacity-90 transition-opacity" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-[17px] font-semibold text-black mb-1">No posts yet</p>
            {isOwner && (
              <Link href="/upload" className="text-sm text-apple-blue mt-1">Share your first photo</Link>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
