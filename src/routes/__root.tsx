import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { MascotProvider } from "@/lib/mascot";
import { MascotPicker } from "@/components/MascotPicker";
import { MascotTutorial } from "@/components/MascotTutorial";
import { MascotChat } from "@/components/MascotChat";
import {
  getUserProfile,
  getCurrentLevel,
  claimDailyMission,
  type UserProfile,
} from "@/lib/gamification";
import { playSound } from "@/lib/sound";
import { Coins, CheckCircle2, Sparkles, X, Trophy, Sun, Moon } from "lucide-react";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">Halaman yang kamu cari tidak ada atau sudah dipindahkan.</p>
        <Link to="/" className="card-lift mt-6 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          Kembali ke peta
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Halaman gagal dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">Terjadi kesalahan. Coba muat ulang.</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="card-lift mt-6 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NUSASCOPE: Platform Pemetaan Isu untuk Pelajar" },
      { name: "description", content: "Platform literasi berita interaktif dan edukasi untuk pelajar SMA." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800;9..144,900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = target.closest("button") || target.closest("a") || target.closest("[role='button']");
      const isExcluded = target.closest(".no-global-sound") || target.closest("[data-has-sound]") || target.closest(".quiz-container") || target.closest(".chatbot-container");

      if (isInteractive && !isExcluded) {
        playSound("pop");
      }
    };

    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, []);

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem("nusascope_dark") === "true") {
                  document.documentElement.classList.add("dark");
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("nusascope_dark") === "true";
    setIsDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const handleToggle = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem("nusascope_dark", String(next));
      } catch (e) {}
      return next;
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
      title={isDark ? "Mode Terang" : "Mode Gelap"}
      className="card-lift inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground shadow-sm transition hover:bg-muted cursor-pointer"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-foreground" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}

function DailyMissionsBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());

  useEffect(() => {
    const handleUpdate = () => setProfile(getUserProfile());
    handleUpdate();
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  const missions = profile.dailyMissions || [];
  const unclaimedCount = missions.filter(
    (m) => !m.claimed
  ).length;

  return (
    <>
      <div className="fixed bottom-5 left-5 z-40" data-tutorial="missions">
        <button
          type="button"
          onClick={() => { playSound("open"); setIsOpen((prev) => !prev); }}
          className="card-lift relative flex items-center gap-2.5 rounded-full border-2 border-brand-red bg-card py-2.5 pl-3 pr-4 shadow-lift cursor-pointer"
        >
          <div className="grid h-9 w-9 place-items-center rounded-full bg-sunny text-amber-900 shadow-sm">
            <Coins className="h-5 w-5" />
          </div>
          <div className="text-left">
            <span className="block text-xs font-bold text-brand-red">Misi Harian</span>
            <span className="block text-[11px] text-muted-foreground">
              {unclaimedCount > 0 ? `${unclaimedCount} belum selesai` : "Semua selesai!"}
            </span>
          </div>
          {unclaimedCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white animate-pulse">
              {unclaimedCount}
            </span>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-ivory p-6 shadow-lift border border-border space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-brand-red" />
                <h3 className="font-display text-xl font-bold text-foreground">Misi Harian Pelajar</h3>
              </div>
              <button
                type="button"
                onClick={() => { playSound("pop"); setIsOpen(false); }}
                className="card-lift rounded-xl p-1.5 text-muted-foreground hover:bg-muted cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground">
              Selesaikan misi di bawah ini setiap hari untuk mengumpulkan tambahan <strong>EXP</strong> (⚡) dan <strong>Koin</strong> (🪙)!
            </p>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {missions.length > 0 ? (
                missions.map((m) => {
                  const isDone = Boolean(m.completed) || (m.progress ?? 0) >= m.target;
                  const canClaim = isDone && !m.claimed;
                  const coinVal = m.rewardCoin ?? m.rewardCoins ?? 0;

                  return (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 rounded-2xl border p-4 ${
                        m.claimed
                          ? "border-success/40 bg-success/10"
                          : canClaim
                          ? "border-brand-red/50 bg-card shadow-soft"
                          : "border-border bg-card shadow-soft"
                      }`}
                    >
                      <div className="space-y-1 pr-2">
                        <p className="font-bold text-sm text-foreground">{m.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Progres: {Math.min(m.progress ?? 0, m.target)} / {m.target}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        {m.claimed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-success">
                            <CheckCircle2 className="h-4 w-4" /> Diklaim
                          </span>
                        ) : canClaim ? (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = claimDailyMission(m.id);
                              if (updated) {
                                setProfile(updated);
                                playSound("open");
                              }
                            }}
                            className="no-global-sound rounded-xl bg-brand-red px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95 cursor-pointer"
                          >
                            Klaim ⚡{m.rewardExp} | 🪙{coinVal}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-sunny/60 px-3 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
                            ⚡ {m.rewardExp} | 🪙 {coinVal}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-xs text-muted-foreground py-6">Tidak ada misi harian yang tersedia saat ini.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function CustomSiteHeader() {
  const [profile, setProfile] = useState<UserProfile>(getUserProfile());

  useEffect(() => {
    const handleUpdate = () => setProfile(getUserProfile());
    window.addEventListener("profile-updated", handleUpdate);
    return () => window.removeEventListener("profile-updated", handleUpdate);
  }, []);

  const currentExp = profile.exp ?? 0;
  const levelNum = getCurrentLevel(currentExp);
  const progressPercent = Math.min(100, Math.round((currentExp % 400) / 4));

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="card-lift flex items-center gap-2">
          <span className="font-display text-2xl font-black tracking-tight text-foreground">
            NUSAS<span className="text-brand-red">CO</span>PE
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 font-semibold text-sm">
          <Link to="/" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Peta</Link>
          <Link to="/jelajah" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Jelajah Isu</Link>
          <Link to="/toko" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Toko Kostum</Link>
          <Link to="/teman-eksplorasi" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Teman Eksplorasi</Link>
          <Link to="/metodologi" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Metodologi</Link>
          <Link to="/tentang" className="relative py-1 hover:text-brand-red transition after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:bg-brand-red after:transition-all hover:after:w-full">Tentang</Link>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden lg:flex items-center gap-3 rounded-full bg-card border border-border px-3.5 py-1.5 text-xs font-bold shadow-sm">
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">🪙 {profile.coins}</span>
            <span className="text-muted-foreground">|</span>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-brand-red font-black">
                <Trophy className="h-3.5 w-3.5" /> Lv.{levelNum}
              </span>
              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-brand-red transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
              <span className="text-[10px] opacity-75">{currentExp} EXP</span>
            </div>
          </div>

          <DarkModeToggle />

          <Link
            to="/profile"
            className="card-lift flex items-center gap-2 rounded-full border-2 border-brand-red/30 bg-card p-1.5 pr-3 shadow-sm hover:border-brand-red transition"
          >
            <div className="h-7 w-7 overflow-hidden rounded-full grid place-items-center bg-muted text-muted-foreground">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <span className="text-[10px] font-bold">👤</span>
              )}
            </div>
            <span className="hidden sm:inline text-xs font-bold text-foreground">{profile.name}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function CustomSiteFooter() {
  return (
    <footer className="border-t border-border bg-card py-8 text-center text-xs text-muted-foreground">
      <div className="mx-auto max-w-7xl px-4 space-y-2">
        <p className="font-bold text-foreground">NUSASCOPE: MELIHAT INDONESIA, MEMAHAMI INFORMASI</p>
        <p>Platform literasi berita interaktif dan edukasi untuk pelajar Indonesia.</p>
      </div>
    </footer>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <MascotProvider>
        <CustomSiteHeader />
        <main>
          <Outlet />
        </main>
        <CustomSiteFooter />
        <MascotPicker />
        <MascotTutorial/>
        <MascotChat />
        <DailyMissionsBubble />
      </MascotProvider>
    </QueryClientProvider>
  );
}