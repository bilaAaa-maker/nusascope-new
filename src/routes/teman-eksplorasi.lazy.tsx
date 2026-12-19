import { useState, useEffect } from "react";
import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useMascot, MASCOTS } from "@/lib/mascot";
import { getUserProfile, saveUserProfile, type UserProfile } from "@/lib/gamification";
import { MASCOT_STORIES } from "@/data/mascotStories";
import { ShoppingBag, Sparkles, Lock, Gift, BookOpen, X } from "lucide-react";
import { playSound } from "@/lib/sound";

export const Route = createLazyFileRoute("/teman-eksplorasi")({
  component: TemanEksplorasiPage,
});

function TemanEksplorasiPage() {
  const { mascot: currentMascot, choose, nickname, ready, getMascotPoseImage } = useMascot();
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());
  const [claimPopup, setClaimPopup] = useState<any | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);

  useEffect(() => {
    const handleUpdate = () => setProfile(getUserProfile());
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  useEffect(() => {
    setStoryOpen(false);
  }, [currentMascot?.id]);

  if (!ready || !currentMascot) {
    return (
      <div className="flex h-96 items-center justify-center text-sm text-muted-foreground">
        Memuat data maskot...
      </div>
    );
  }

  const getRequiredLevel = (id: string) => {
    if (id === "jalu") return 2;
    if (id === "titi") return 3;
    if (id === "bimo") return 4;
    return 1;
  };

  const handleClaimMascot = (m: any) => {
    playSound("correct");
    const updated = {
      ...profile,
      unlockedMascots: [...profile.unlockedMascots, m.id],
      claimedLevels: [...profile.claimedLevels, getRequiredLevel(m.id)],
    };
    saveUserProfile(updated);
    setClaimPopup(m);
  };

  const stageImageSrc = getMascotPoseImage ? getMascotPoseImage("idle") : currentMascot.img;
  const activeStory = MASCOT_STORIES[currentMascot.id];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      {claimPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-card p-6 text-center shadow-lift space-y-4 animate-bubble-pop">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-red/10">
              <img src={claimPopup.img} alt={claimPopup.name} className="h-16 w-16 object-contain" />
            </div>
            <h3 className="font-display text-xl font-bold text-navy">Selamat!</h3>
            <p className="text-xs text-muted-foreground">
              Teman eksplorasi baru mu telah terbuka:{" "}
              <strong className="text-brand-red">{claimPopup.name}</strong>!
            </p>
            <button
              type="button"
              onClick={() => {
                choose(claimPopup.id, nickname);
                setClaimPopup(null);
              }}
              className="w-full rounded-2xl bg-brand-red py-3 text-xs font-bold text-white shadow-soft"
            >
              Gunakan Sekarang
            </button>
          </div>
        </div>
      )}

  {/* Modal Kisah Hewan Asli per Maskot (Full Screen + Animasi) */}
      {storyOpen && activeStory && (
        <div className="fixed inset-0 z-50 h-screen w-screen overflow-y-auto bg-gradient-to-b from-background via-background to-muted/30 backdrop-blur-md">
          <div className="mx-auto flex min-h-full max-w-6xl flex-col justify-between px-6 py-8 sm:px-10 space-y-6">
            <div className="space-y-6">
              {/* Header */}
              <div className="story-stagger flex items-start justify-between gap-4 border-b border-border pb-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 rounded-full bg-brand-red/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-red">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{currentMascot.name} • {currentMascot.animal}</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-4xl font-bold text-navy pt-1">
                    {activeStory.folkloreTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryOpen(false)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-bold text-navy shadow-soft hover:-translate-y-0.5 hover:border-brand-red hover:text-brand-red transition shrink-0"
                  aria-label="Tutup kisah maskot"
                >
                  <X className="h-4 w-4" />
                  <span>Tutup</span>
                </button>
              </div>

              {/* 2 Foto Hewan Asli */}
              <div className="story-stagger story-delay-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="group relative overflow-hidden rounded-3xl border border-border bg-card aspect-video shadow-soft">
                  <img
                    src={activeStory.photos[0]}
                    alt={`Foto asli ${currentMascot.animal} 1`}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Foto 01
                  </span>
                </div>
                <div className="group relative overflow-hidden rounded-3xl border border-border bg-card aspect-video shadow-soft">
                  <img
                    src={activeStory.photos[1]}
                    alt={`Foto asli ${currentMascot.animal} 2`}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Foto 02
                  </span>
                </div>
              </div>

              {/* Cerita Dongeng */}
              <div className="story-stagger story-delay-2 rounded-3xl border border-border bg-card p-5 sm:p-6 space-y-2 shadow-soft transition hover:border-brand-red/40">
                <p className="text-xs sm:text-sm font-bold text-navy flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-brand-red" />
                  <span>Cerita di Balik Hewan</span>
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {activeStory.folklore}
                </p>
              </div>

              {/* Asal, Populasi, Kondisi Sekarang */}
              <div className="story-stagger story-delay-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-3xl border border-border bg-card p-5 space-y-1.5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-brand-red/40">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-red">
                    Asal
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-navy leading-relaxed">
                    {activeStory.origin}
                  </p>
                </div>
                <div className="rounded-3xl border border-border bg-card p-5 space-y-1.5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-brand-red/40">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-red">
                    Populasi
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-navy leading-relaxed">
                    {activeStory.population}
                  </p>
                </div>
                <div className="rounded-3xl border border-border bg-card p-5 space-y-1.5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift hover:border-brand-red/40">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-red">
                    Kondisi Sekarang
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-navy leading-relaxed">
                    {activeStory.currentCondition}
                  </p>
                </div>
              </div>
            </div>

            <p className="story-stagger story-delay-3 text-xs text-muted-foreground pt-2 border-t border-border">
              Sumber: {activeStory.source}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-brand-red" /> Teman Eksplorasi
          </h1>
          <p className="text-xs text-muted-foreground">Koleksi maskot penjelajah Nusantara!</p>
        </div>
        <Link
          to="/toko"
          className="card-lift inline-flex items-center gap-2 rounded-2xl bg-brand-red px-4 py-2 text-xs font-bold text-white shadow-soft"
        >
          <ShoppingBag className="h-4 w-4" /> Toko Kostum
        </Link>
      </div>

      {/* Panggung Maskot + Tombol di Samping */}
      <div className="flex flex-col md:flex-row items-center justify-center gap-4">
        <div className="relative flex h-72 w-72 shrink-0 items-center justify-center rounded-3xl bg-sky/20 border border-border shadow-soft overflow-hidden">
          <img
            src={stageImageSrc}
            alt={currentMascot.name}
            className="h-52 w-52 object-contain relative z-0 animate-mascot-idle"
            onError={(e) => {
              (e.target as HTMLImageElement).src = currentMascot.img;
            }}
          />
        </div>

        {activeStory && (
          <button
            type="button"
            onClick={() => {
              playSound("pop");
              setStoryOpen(true);
            }}
            className="card-lift inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs font-bold text-navy shadow-soft hover:border-brand-red hover:text-brand-red transition"
          >
            <BookOpen className="h-4 w-4 text-brand-red shrink-0" />
            <span>Kisah Hewan</span>
          </button>
        )}
      </div>

      <div className="text-center space-y-1">
        <h2 className="font-display text-2xl font-bold text-navy">{currentMascot.name}</h2>
        <p className="text-xs font-semibold text-brand-red">
          {currentMascot.animal} • Asal: {currentMascot.origin}
        </p>
      </div>

      <div className="space-y-3 pt-4 border-t border-border">
        <h3 className="font-display text-sm font-bold text-navy text-center">
          Koleksi Teman Eksplorasi:
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {MASCOTS.map((m) => {
            const reqLv = getRequiredLevel(m.id);
            const isUnlocked = profile.unlockedMascots.includes(m.id);
            const canClaim = !isUnlocked && profile.level >= reqLv;
            const isSelected = m.id === currentMascot.id;

            return (
              <div
                key={m.id}
                className={`relative flex flex-col justify-between p-4 rounded-2xl border transition ${
                  isSelected
                    ? "border-brand-red bg-brand-red/10 shadow-soft"
                    : "border-border bg-card"
                }`}
              >
                {canClaim && (
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white shadow-soft animate-bounce">
                    !
                  </span>
                )}

                <div className="flex items-center gap-3">
                  <img
                    src={m.img}
                    alt={m.name}
                    className={`h-12 w-12 object-contain ${!isUnlocked ? "opacity-40 grayscale" : ""}`}
                  />
                  <div>
                    <p className="font-bold text-xs text-navy">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground">{m.origin}</p>
                  </div>
                </div>

                <div className="mt-4">
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        playSound("pop");
                        choose(m.id, nickname);
                      }}
                      className={`w-full py-1.5 rounded-xl text-xs font-bold ${
                        isSelected ? "bg-brand-red text-white" : "bg-muted text-navy"
                      }`}
                    >
                      {isSelected ? "Sedang Digunakan" : "Gunakan"}
                    </button>
                  ) : canClaim ? (
                    <button
                      type="button"
                      onClick={() => handleClaimMascot(m)}
                      className="w-full py-1.5 rounded-xl bg-brand-red text-xs font-bold text-white animate-pulse flex items-center justify-center gap-1"
                    >
                      <Gift className="h-3.5 w-3.5" /> Klaim Lv.{reqLv}
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-1 py-1.5 rounded-xl bg-muted/50 text-[11px] font-semibold text-muted-foreground">
                      <Lock className="h-3 w-3" /> Lv.{reqLv} Terkunci
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}