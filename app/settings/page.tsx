"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/auth/login"); return; }
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (profile) {
        setFullName(profile.full_name ?? "");
        setBio(profile.bio ?? "");
      }
    }
    load();
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("profiles").update({ full_name: fullName, bio }).eq("id", user.id);
    setLoading(false);
    if (error) { setError(error.message); } else { setSaved(true); setTimeout(() => setSaved(false), 2000); }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-[470px] mx-auto px-4 pt-24 pb-20">
        <h1 className="text-[22px] font-semibold mb-6">Edit Profile</h1>

        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-field"
            maxLength={60}
          />
          <textarea
            placeholder="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="input-field resize-none"
            rows={3}
            maxLength={150}
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {saved ? "Saved" : loading ? "Saving…" : "Save Changes"}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-apple-separator">
          <button onClick={handleSignOut} className="text-red-500 text-sm font-medium">
            Sign Out
          </button>
        </div>
      </main>
    </div>
  );
}
