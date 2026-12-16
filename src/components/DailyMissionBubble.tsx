import { useState, useEffect } from "react";
import { getUserProfile, type UserProfile } from "@/lib/gamification";
import { playSound } from "@/lib/sound";
import { Coins, X, CheckCircle2, Sparkles } from "lucide-react";

export function DailyMissionsBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());

  useEffect(() => {
    const handleUpdate = () => setProfile(getUserProfile());
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  const incompleteCount = profile.dailyMissions.filter((m) => !m.completed).length;

  return (
    <>
      
      <div className="fixed bottom-5 left-5 z-40" data-tutorial="missions">
        <button
          type="button"
          onClick={() => {
            playSound("pop");
            setIsOpen((prev) => !prev);
          }}
          className="card-lift relative flex items-center gap-2.5 rounded-full border-2 border-brand-red bg-card py-2.5 pl-3 pr-4 shadow-lift"
        >
          <div className="grid h-9 w-9 place-items-center rounded-full bg-sunny text-amber-900 shadow-sm">
            <Coins className="h-5 w-5" />
          </div>
          <div className="text-left">
            <span className="block text-xs font-bold text-brand-red">Misi Harian</span>
            <span className="block text-[11px] text-muted-foreground">
              {incompleteCount > 0 ? `${incompleteCount} belum selesai` : "Semua selesai!"}
            </span>
          </div>
          {incompleteCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white animate-pulse">
              {incompleteCount}
            </span>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-ivory p-6 shadow-lift border border-border">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-red" />
                <h3 className="font-display text-xl font-bold text-navy">Misi Harian Pelajar</h3>
              </div>
              <button
                onClick={() => {
                  playSound("pop");
                  setIsOpen(false);
                }}
                className="rounded-xl p-1.5 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Selesaikan misi di bawah ini setiap hari untuk mengumpulkan **EXP** dan **Koin** tambahan!
            </p>

            <div className="mt-4 space-y-3">
              {profile.dailyMissions.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-center justify-between rounded-2xl border p-4 ${
                    m.completed ? "border-success/40 bg-success/10" : "border-border bg-card"
                  }`}
                >
                  <div className="space-y-1">
                    <p className="font-bold text-sm text-foreground">{m.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Progres: {m.progress} / {m.target}
                    </p>
                  </div>
                  <div className="text-right">
                    {m.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-success">
                        <CheckCircle2 className="h-4 w-4" /> Selesai
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-sunny/60 px-3 py-1 text-xs font-bold text-amber-900">
                        +{m.rewardExp} EXP | +{m.rewardCoins} 🪙
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}