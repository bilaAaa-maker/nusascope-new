import { useState, useRef, useEffect } from "react";
import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { getUserProfile, saveUserProfile, getCurrentLevel, type UserProfile } from "@/lib/gamification";
import { Trophy, Coins, Zap, BookOpen, Edit3, Save, Camera, User, ArrowUpRight } from "lucide-react";

export const Route = createLazyFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(() => getUserProfile());
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name || "Pelajar Cerdas");
  const [schoolInput, setSchoolInput] = useState(profile.school || "SMA Negeri 1 Indonesia");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleUpdate = () => {
      const latest = getUserProfile();
      setProfile(latest);
      setNameInput(latest.name || "Pelajar Cerdas");
      setSchoolInput(latest.school || "SMA Negeri 1 Indonesia");
    };
    handleUpdate();
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  const handleSave = () => {
    const updated = { ...profile, name: nameInput, school: schoolInput };
    saveUserProfile(updated);
    setIsEditing(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const updated = { ...profile, avatarUrl: base64String };
        saveUserProfile(updated);
      };
      reader.readAsDataURL(file);
    }
  };

  const historyList = profile.readingHistory || profile.readHistory || [];
  const computedLevel = getCurrentLevel(profile.exp ?? 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0B192C] to-brand-red p-6 text-white shadow-lift flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 w-full sm:w-auto">
          <div className="relative shrink-0">
            <div className="h-20 w-20 rounded-2xl bg-card border-2 border-white/30 flex items-center justify-center overflow-hidden shadow-soft text-muted-foreground">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-10 w-10 text-muted-foreground/60" />
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-red text-white border-2 border-white shadow-soft transition hover:scale-110 cursor-pointer"
              title="Ganti Foto Profil"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold">Pelajar Penjelajah NUSASCOPE</span>
            <h1 className="font-display text-2xl font-bold mt-1">{profile.name}</h1>
            <p className="text-xs text-white/80">{profile.school}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isEditing) handleSave();
            else setIsEditing(true);
          }}
          className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-xs font-bold text-[#0B192C] shadow-soft transition hover:bg-ivory cursor-pointer shrink-0"
        >
          {isEditing ? (
            <>
              <Save className="h-4 w-4 text-brand-red" /> Simpan Perubahan
            </>
          ) : (
            <>
              <Edit3 className="h-4 w-4 text-brand-red" /> Edit Profil
            </>
          )}
        </button>
      </div>

      {isEditing && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
          <h2 className="font-display text-sm font-bold text-foreground">Pengaturan Nama &amp; Sekolah</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Nama Panggilan</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground">Asal Sekolah</label>
              <input
                type="text"
                value={schoolInput}
                onChange={(e) => setSchoolInput(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
              />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft flex items-center gap-4">
          <div className="rounded-2xl bg-brand-red/10 p-3 text-brand-red">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Level Literasi</p>
            <p className="font-display text-lg font-bold text-foreground">Lv.{computedLevel} — Pejuang Berita</p>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft flex items-center gap-4">
          <div className="rounded-2xl bg-sunny/20 p-3 text-amber-600 dark:text-amber-400">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total EXP</p>
            <p className="font-display text-lg font-bold text-brand-red">{profile.exp} EXP</p>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5 shadow-soft flex items-center gap-4">
          <div className="rounded-2xl bg-sunny/25 p-3 text-amber-600 dark:text-amber-400">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Koin</p>
            <p className="font-display text-lg font-bold text-amber-600 dark:text-amber-400">{profile.coins} Koin</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-red" /> Riwayat Membaca Artikel
          </h2>
          <span className="text-xs font-semibold text-muted-foreground">{historyList.length} artikel</span>
        </div>

        <div className="space-y-3">
          {historyList.length > 0 ? (
            historyList.map((item) => (
              <Link
                key={item.id}
                to="/isu/$id"
                params={{ id: item.id }}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-border bg-muted/40 hover:bg-muted transition"
              >
                <div>
                  <span className="rounded-full bg-sky/30 px-2.5 py-0.5 text-[10px] font-bold text-foreground">
                    {item.category}
                  </span>
                  <p className="font-bold text-sm text-foreground mt-1">{item.title}</p>
                  {item.count && item.count > 1 && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">Dibaca {item.count}x</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs text-muted-foreground">
                  <span>{item.date}</span>
                  <ArrowUpRight className="h-4 w-4 text-brand-red" />
                </div>
              </Link>
            ))
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4">Belum ada riwayat membaca artikel.</p>
          )}
        </div>
      </div>
    </div>
  );
}