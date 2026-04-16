"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusSquare, User } from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface HeaderProps {
  user?: SupabaseUser | null;
}

export default function Header({ user: initialUser }: HeaderProps) {
  const pathname = usePathname();
  const [username, setUsername] = useState<string | null>(null);
  const [user, setUser] = useState(initialUser);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user: u } } = await supabase.auth.getUser();
      setUser(u);
      if (u) {
        const { data } = await supabase.from("profiles").select("username").eq("id", u.id).single();
        setUsername(data?.username ?? null);
      }
    }
    load();
  }, []);

  return (
    <>
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-apple-separator">
        <div className="max-w-[470px] mx-auto px-4 h-12 flex items-center justify-between">
          <Link href="/" className="text-[20px] font-bold tracking-tight text-black">
            Pixframe
          </Link>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/upload" className="text-black hover:opacity-60 transition-opacity">
                  <PlusSquare size={22} strokeWidth={1.5} />
                </Link>
                <Link href={username ? `/profile/${username}` : "/settings"} className="text-black hover:opacity-60 transition-opacity">
                  <User size={22} strokeWidth={1.5} />
                </Link>
              </>
            ) : (
              <Link href="/auth/login" className="text-sm font-medium text-black">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Bottom tab bar (mobile feel) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-apple-separator">
        <div className="max-w-[470px] mx-auto flex items-center justify-around h-14">
          <Link href="/" className={`flex flex-col items-center transition-opacity ${pathname === "/" ? "text-black" : "text-apple-gray hover:opacity-60"}`}>
            <Home size={22} strokeWidth={pathname === "/" ? 2 : 1.5} />
          </Link>
          {user && (
            <Link href="/upload" className={`flex flex-col items-center transition-opacity ${pathname === "/upload" ? "text-black" : "text-apple-gray hover:opacity-60"}`}>
              <PlusSquare size={22} strokeWidth={pathname === "/upload" ? 2 : 1.5} />
            </Link>
          )}
          <Link
            href={username ? `/profile/${username}` : "/auth/login"}
            className={`flex flex-col items-center transition-opacity ${pathname.startsWith("/profile") ? "text-black" : "text-apple-gray hover:opacity-60"}`}
          >
            <User size={22} strokeWidth={pathname.startsWith("/profile") ? 2 : 1.5} />
          </Link>
        </div>
      </nav>
    </>
  );
}
