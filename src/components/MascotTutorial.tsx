import { useEffect, useState, useCallback } from "react";
import { useMascot, mascotDisplayName } from "@/lib/mascot";
import { playSound } from "@/lib/sound";
import { X, ChevronRight, ChevronLeft, RotateCcw } from "lucide-react";

interface TutorialStepItem {
  id: string;
  title: string;
  getText: (displayName: string) => string;
}

const TUTORIAL_STEPS: TutorialStepItem[] = [
  {
    id: "map",
    title: "Peta Interaktif 38 Provinsi",
    getText: (name) =>
      `Halo! Aku ${name}. Di sini kamu bisa klik titik atau provinsi di peta Indonesia buat lihat isu yang terjadi di daerah tersebut.`,
  },
  {
    id: "filters",
    title: "Filter & Pencarian Isu",
    getText: (name) =>
      `${name} siap bantu cari isu! Kamu bisa saring berdasarkan kategori, provinsi, kata kunci, atau buka tab Tersimpan buat baca berita bookmark kamu.`,
  },
  {
    id: "explore",
    title: "Kartu Isu & Mode Baca",
    getText: (name) =>
      `Klik kartu isu buat baca cerita lengkap, cek sumber verifikasinya, lalu kerjakan kuis singkat buat dapetin EXP dan koin!`,
  },
  {
    id: "missions",
    title: "Misi Harian & Level",
    getText: (name) =>
      `Jangan lupa selesaikan Misi Harian di pojok kiri bawah ya! Makin sering belajar, makin naik level dan koinmu.`,
  },
  {
    id: "chat",
    title: "Ngobrol Bareng Maskot",
    getText: (name) =>
      `Kalau bingung sama istilah atau isi berita, pencet tombol chat di pojok kanan bawah buat ngobrol langsung sama ${name}!`,
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function MascotTutorial() {
  const {
    mascot,
    nickname,
    getMascotPoseImage,
    tutorialOpen,
    setTutorialOpen,
    tutorialStep,
    setTutorialStep,
  } = useMascot();

  const [rect, setRect] = useState<RectBox | null>(null);

  const stepConfig = TUTORIAL_STEPS[tutorialStep] ?? TUTORIAL_STEPS[0]!;
  const isLast = tutorialStep >= TUTORIAL_STEPS.length - 1;

  const finishTutorial = useCallback(() => {
    playSound("pop");
    try {
      localStorage.setItem("nusascope-tutorial-v1", "done");
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    setTutorialOpen(false);
  }, [setTutorialOpen]);

  useEffect(() => {
    if (!tutorialOpen) {
      setRect(null);
      return;
    }

    const updateTargetPosition = () => {
      const el = document.querySelector(`[data-tutorial="${stepConfig.id}"]`) as HTMLElement | null;

      if (el) {
        const style = window.getComputedStyle(el);
        // Hanya scroll jika elemen bukan position: fixed (seperti Misi Harian / Chat)
        if (style.position !== "fixed") {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        const r = el.getBoundingClientRect();
        const pad = 8;
        setRect({
          top: Math.max(8, r.top - pad),
          left: Math.max(8, r.left - pad),
          width: r.width + pad * 2,
          height: r.height + pad * 2,
        });
      } else {
        setRect(null);
      }
    };

    updateTargetPosition();
    const timer = setTimeout(updateTargetPosition, 300);
    window.addEventListener("resize", updateTargetPosition);
    window.addEventListener("scroll", updateTargetPosition, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateTargetPosition);
      window.removeEventListener("scroll", updateTargetPosition, true);
    };
  }, [tutorialOpen, stepConfig.id]);

  if (!tutorialOpen || !mascot) return null;

  const displayName = mascotDisplayName(mascot, nickname);
  const avatarSrc = getMascotPoseImage("happy") || mascot.img;

  return (
    <div
      className="fixed inset-0 z-[9990] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial penggunaan NUSASCOPE"
    >
      {/* Lapisan gelap penahan klik di seluruh layar */}
      <div
        className="fixed inset-0 transition-opacity duration-300"
        style={{ backgroundColor: rect ? "transparent" : "rgba(6, 12, 24, 0.78)" }}
      />

      {/* Lubang Spotlight terang yang menyorot elemen target */}
      {rect && (
        <div
          className="fixed z-[9992] rounded-3xl border-2 border-brand-red pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgba(6, 12, 24, 0.78)",
          }}
        />
      )}

      {/* Maskot + Gelembung Penjelasan (Selalu di paling depan z-[9999]) */}
      <div className="fixed bottom-5 right-5 z-[9999] flex max-w-md items-end gap-3 sm:gap-4 animate-bubble-pop">
        <div className="rounded-3xl rounded-br-sm border border-border bg-card p-4 sm:p-5 text-card-foreground shadow-lift">
          <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider text-brand-red">
            <span>
              {displayName} • {tutorialStep + 1}/{TUTORIAL_STEPS.length}
            </span>
            <button
              type="button"
              onClick={finishTutorial}
              className="no-global-sound inline-flex items-center gap-1 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Lewati tutorial"
            >
              <span>Lewati</span>
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <h3 className="mt-1 font-display text-base font-bold text-foreground">
            {stepConfig.title}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
            {stepConfig.getText(displayName)}
          </p>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                playSound("pop");
                setTutorialStep(0);
              }}
              className="no-global-sound inline-flex items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer"
              title="Ulang dari awal"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulang</span>
            </button>

            <div className="flex items-center gap-2">
              {tutorialStep > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playSound("pop");
                    setTutorialStep(tutorialStep - 1);
                  }}
                  className="no-global-sound inline-flex items-center gap-1 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-bold hover:bg-muted cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Balik</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (isLast) {
                    finishTutorial();
                  } else {
                    playSound("pop");
                    setTutorialStep(tutorialStep + 1);
                  }
                }}
                className="no-global-sound inline-flex items-center gap-1 rounded-xl bg-brand-red px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95 cursor-pointer"
              >
                <span>{isLast ? "Selesai" : "Lanjut"}</span>
                {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <img
          src={avatarSrc}
          alt={displayName}
          onError={(e) => {
            (e.target as HTMLImageElement).src = mascot.img;
          }}
          className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 object-contain drop-shadow-xl animate-mascot-idle"
        />
      </div>
    </div>
  );
}