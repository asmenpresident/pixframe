"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Header from "@/components/Header";
import { createClient } from "@/lib/supabase/client";
import { ImagePlus, X } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("Image must be under 10 MB.");
      return;
    }
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth/login");
      return;
    }

    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("posts")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setError("Upload failed. Please try again.");
      setLoading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from("posts").getPublicUrl(path);

    const { error: insertError } = await supabase.from("posts").insert({
      user_id: user.id,
      image_url: publicUrl,
      caption: caption.trim() || null,
    });

    if (insertError) {
      setError("Failed to save post. Please try again.");
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="max-w-[470px] mx-auto px-4 pt-24 pb-20">
        <h1 className="text-[22px] font-semibold mb-6">New Post</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Image picker */}
          <div
            onClick={() => fileRef.current?.click()}
            className="relative w-full aspect-square rounded-2xl overflow-hidden bg-apple-light-gray flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity"
          >
            {preview ? (
              <>
                <Image src={preview} alt="Preview" fill className="object-cover" />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
                >
                  <X size={14} color="white" />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 text-apple-gray">
                <ImagePlus size={36} strokeWidth={1.5} />
                <span className="text-sm font-medium">Tap to select photo</span>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />

          {/* Caption */}
          <textarea
            placeholder="Write a caption…"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={2200}
            rows={3}
            className="input-field resize-none"
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={!file || loading}
            className="btn-primary w-full"
          >
            {loading ? "Sharing…" : "Share"}
          </button>
        </form>
      </main>
    </div>
  );
}
