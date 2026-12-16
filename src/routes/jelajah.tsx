import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  LayoutGrid,
  MapPin,
  Rows3,
  ShieldCheck,
} from "lucide-react";
import { ISSUES } from "@/data/issues";
import { CATEGORY_LABEL, STATUS_HELP, type Category, type Issue } from "@/data/types";
import { EMPTY_FILTERS, filterIssues, formatDate, type Filters } from "@/lib/filters";
import { getBookmarkedIds, toggleBookmarkId } from "@/lib/bookmarks";
import { FilterBar } from "@/components/FilterBar";
import { IssueCard } from "@/components/IssueCard";
import { CATEGORY_BG, CategoryBadge, StatusBadge } from "@/components/Badges";
import { playSound } from "@/lib/sound";

export const Route = createFileRoute("/jelajah")({
  head: () => ({
    meta: [
      { title: "Jelajah Isu — NUSASCOPE" },
      {
        name: "description",
        content:
          "Direktori isu Indonesia yang dijelaskan dengan bahasa sederhana, lengkap dengan status verifikasi dan sumber.",
      },
      { property: "og:title", content: "Jelajah Isu — NUSASCOPE" },
      { property: "og:description", content: "Cari dan saring isu berdasarkan provinsi, kategori, dan status." },
    ],
  }),
  component: Jelajah,
});

function Jelajah() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => getBookmarkedIds());
  const [viewMode, setViewMode] = useState<"grid" | "tiktok">("grid");

  useEffect(() => {
    const syncIds = () => setBookmarkedIds(getBookmarkedIds());
    syncIds();
    window.addEventListener("bookmarks-updated", syncIds);
    return () => window.removeEventListener("bookmarks-updated", syncIds);
  }, []);

  // Deduplikasi kategori agar "Kebijakan Publik" tidak muncul dua kali
  const uniqueCategories = useMemo(() => {
    const keys = Object.keys(CATEGORY_LABEL) as Category[];
    const seenLabels = new Set<string>();
    return keys.filter((k) => {
      const label = CATEGORY_LABEL[k];
      if (seenLabels.has(label)) return false;
      seenLabels.add(label);
      return true;
    });
  }, []);

  const results = useMemo(() => {
    const filtered = filterIssues(ISSUES, filters);
    if (!onlyBookmarked) return filtered;
    const savedSet = new Set(bookmarkedIds);
    return filtered.filter((issue) => savedSet.has(String(issue.id)));
  }, [filters, onlyBookmarked, bookmarkedIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black md:text-5xl">Jelajah Isu</h1>
        <p className="max-w-2xl text-muted-foreground">
          Semua isu di sini adalah peristiwa yang sudah lewat dan dipakai sebagai bahan belajar. Perhatikan tanggal dan
          status di setiap kartu.
        </p>
      </div>

      {/* Baris Kategori + Tombol Switch Mode di Sebelah Kanan */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              onlyBookmarked
                ? "border-amber-500 bg-amber-500 text-white"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${onlyBookmarked ? "fill-current" : ""}`} />
            <span>Tersimpan ({bookmarkedIds.length})</span>
          </button>

          {uniqueCategories.map((c) => {
            const active = filters.category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setFilters({ ...filters, category: active ? null : c })}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? `${CATEGORY_BG[c]} border-transparent text-accent-foreground`
                    : "border-border bg-card hover:bg-muted"
                }`}
              >
                {CATEGORY_LABEL[c]}
              </button>
            );
          })}
        </div>

        {/* Segmented Switch Mode Baca */}
        <div
          role="group"
          aria-label="Mode tampilan berita"
          className="inline-flex shrink-0 self-start lg:self-auto items-center rounded-full border border-border bg-card p-1 shadow-sm"
        >
          <button
            type="button"
            onClick={() => {
              playSound("pop");
              setViewMode("grid");
            }}
            className={`no-global-sound inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              viewMode === "grid"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Kartu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound("pop");
              setViewMode("tiktok");
            }}
            className={`no-global-sound inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              viewMode === "tiktok"
                ? "bg-brand-red text-white shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Rows3 className="h-3.5 w-3.5" />
            <span>Mode Scroll</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <FilterBar value={filters} onChange={setFilters} />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {results.length} isu ditemukan{onlyBookmarked ? " di bookmark" : ""}
        </p>
        {viewMode === "tiktok" && results.length > 0 && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red">
            <ChevronUp className="h-3.5 w-3.5" />
            <ChevronDown className="h-3.5 w-3.5" />
            Scroll ke bawah untuk pindah ke isu berikutnya
          </p>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-display text-xl font-bold">
            {onlyBookmarked ? "Belum ada isu di bookmark" : "Tidak ada isu yang cocok"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {onlyBookmarked
              ? "Klik ikon bookmark pada berita untuk menyimpannya agar bisa dibaca lain kali."
              : "Kategori ini belum punya konten demonstrasi. Coba filter lain."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((i) => (
            <IssueCard key={i.id} issue={i} />
          ))}
        </div>
      ) : (
        <TikTokVerticalFeed
          issues={results}
          bookmarkedIds={bookmarkedIds}
        />
      )}
    </div>
  );
}

/* ============================================================================
   MODE SCROLL VERTIKAL (FOTO/DOKUMENTASI DI KIRI + BACAAN, SUMBER, KUIS DI KANAN)
============================================================================ */
function TikTokVerticalFeed({
  issues,
  bookmarkedIds,
}: {
  issues: Issue[];
  bookmarkedIds: string[];
}) {
  const savedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  return (
    <div className="mt-4 h-[78vh] min-h-[540px] max-h-[820px] overflow-y-scroll snap-y snap-mandatory space-y-6 rounded-3xl pr-1 scroll-smooth">
      {issues.map((issue, idx) => {
        const isSaved = savedSet.has(String(issue.id));
        const images = issue.images ?? [];
        const [activeImgIdx, setActiveImgIdx] = useState(0);
        const currentImg = images[activeImgIdx] ?? images[0];

        return (
          <article
            key={issue.id}
            className="snap-start h-full w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
          >
            {/* KIRI (7 kolom): Foto / Dokumentasi Berita */}
            <div className="lg:col-span-7 relative flex flex-col justify-between bg-slate-950 text-white h-64 sm:h-80 lg:h-full overflow-hidden">
              {currentImg ? (
                <>
                  <img
                    src={currentImg.url}
                    alt={currentImg.caption || issue.headline}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/45" />
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#0A2240] via-[#163C6E] to-[#09111E]" />
              )}

              {/* Overlay Atas: Badge Kategori, Status & Urutan Slide */}
              <div className="relative z-10 flex items-center justify-between gap-2 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge c={issue.category} />
                  <StatusBadge s={issue.status} />
                </div>
                <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                  {idx + 1} / {issues.length}
                </span>
              </div>

              {/* Overlay Bawah: Caption Foto & Switcher jika ada > 1 dokumentasi */}
              <div className="relative z-10 p-5 space-y-2.5">
                {currentImg?.caption ? (
                  <p className="text-xs leading-relaxed text-white/90 bg-black/45 backdrop-blur-sm rounded-xl p-3 border border-white/10">
                    {currentImg.caption}
                    {currentImg.source ? ` (Sumber: ${currentImg.source})` : ""}
                  </p>
                ) : (
                  <p className="text-xs text-white/75">
                    Dokumentasi wilayah: {issue.locationLabel}
                  </p>
                )}

                {images.length > 1 && (
                  <div className="flex items-center gap-2">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImgIdx(i)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          i === activeImgIdx ? "w-7 bg-brand-red" : "w-2 bg-white/50 hover:bg-white/80"
                        }`}
                        aria-label={`Lihat foto ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* KANAN (5 kolom): Bacaan Lengkap, Sumber, dan Kuis di Bagian Bawah */}
            <div className="lg:col-span-5 flex flex-col h-full overflow-y-auto p-6 md:p-7">
              {/* Header Judul + Tombol Bookmark */}
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-2xl font-black leading-snug text-foreground">
                  {issue.headline}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    const res = toggleBookmarkId(issue.id);
                    playSound(res.bookmarked ? "open" : "pop");
                  }}
                  title={isSaved ? "Tersimpan di Bookmark" : "Simpan Berita"}
                  className={`no-global-sound inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shrink-0 transition cursor-pointer ${
                    isSaved
                      ? "border-amber-400/70 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                      : "border-border bg-muted/50 text-foreground hover:bg-muted"
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`} />
                  <span>{isSaved ? "Tersimpan" : "Simpan"}</span>
                </button>
              </div>

              {/* Lokasi & Tanggal */}
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-red" />
                  {issue.locationLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-brand-red" />
                  {formatDate(issue.eventDate)}
                </span>
              </div>

              {/* Kotak Status Verifikasi */}
              <div className="mt-3 rounded-xl border border-border bg-mist/60 px-3.5 py-2.5 text-xs text-foreground">
                <strong>Status:</strong> {STATUS_HELP[issue.status]}
              </div>

              {/* Isi Bacaan Berita + Hubungan Indonesia Emas 2045 */}
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/90">
                {issue.article.map((p, i) =>
                  p.startsWith("## ") ? (
                    <h3 key={i} className="pt-2 font-display text-base font-bold text-foreground">
                      {p.slice(3)}
                    </h3>
                  ) : (
                    <p key={i}>{p}</p>
                  )
                )}

                <div className="rounded-2xl border border-border bg-muted/40 p-4">
                  <h4 className="font-display text-sm font-bold text-brand-red">
                    Apa hubungannya dengan Indonesia Emas 2045?
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{issue.emas2045}</p>
                </div>
              </div>

              {/* Sumber & Verifikasi (Tetap ada seperti mode biasa) */}
              <div className="mt-6 rounded-2xl border border-border bg-muted/30 p-4 space-y-2.5">
                <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-foreground">
                  <ShieldCheck className="h-4 w-4 text-brand-red" /> Sumber &amp; Verifikasi
                </h4>
                <ul className="space-y-2">
                  {issue.sources.map((s) => (
                    <li key={s.url + s.name} className="text-xs">
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-brand-red"
                      >
                        {s.name} <ExternalLink className="h-3 w-3" />
                      </a>
                      <span className="block text-[11px] text-muted-foreground">
                        {s.kind}
                        {s.note ? ` · ${s.note}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tombol Kuis di Bagian Paling Bawah Setelah Baca Berita */}
              <div className="mt-5 pt-4 border-t border-border">
                <Link
                  to="/kuis/$id"
                  params={{ id: issue.id }}
                  className="card-lift flex w-full items-center justify-center rounded-2xl bg-brand-red px-5 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95"
                >
                  Sudah paham ceritanya? Mulai Kuis →
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}