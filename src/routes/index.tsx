import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ISSUES } from "@/data/issues";
import { EMPTY_FILTERS, filterIssues, type Filters } from "@/lib/filters";
import { IndonesiaMap } from "@/components/IndonesiaMap";
import { FilterBar } from "@/components/FilterBar";
import { IssueCard } from "@/components/IssueCard";
import { Logo } from "@/components/Logo";
import { useMascot, MascotProvider } from "@/lib/mascot";
import { playSound } from "@/lib/sound";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NUSASCOPE: Platform Pemetaan Isu untuk Pelajar" },
      { name: "description", content: "Jelajahi isu dari berbagai provinsi lewat peta interaktif Indonesia, lalu pahami cerita di balik beritanya." },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" }
    ],
  }),
  component: HomeRoute,
});

function HomeRoute() {
  return (
    <MascotProvider>
      <Home />
    </MascotProvider>
  );
}

function Home() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const results = useMemo(() => filterIssues(ISSUES, filters), [filters]);
  const { mascot, getMascotPoseImage } = useMascot();

  const currentAvatarImg = getMascotPoseImage ? getMascotPoseImage("basic") : mascot?.img;

  return (
    <div className="bg-hero">
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-8 md:pt-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo size="lg" />
            <p className="mt-3 font-display text-xl font-semibold text-brand-red md:text-2xl">Melihat Indonesia, Memahami Informasi.</p>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Klik titik di peta atau pilih provinsi untuk menemukan isu, lalu baca cerita di balik beritanya lengkap dengan sumbernya.
            </p>
          </div>

          {mascot && (
            <div className="flex items-center gap-4 bg-card/60 backdrop-blur border border-border p-4 rounded-3xl shadow-soft max-w-md">
              <img 
                src={currentAvatarImg} 
                alt={mascot.name} 
                className="h-24 w-24 object-contain shrink-0 drop-shadow-md animate-mascot-idle"
                onError={(e) => { (e.target as HTMLImageElement).src = mascot.img; }}
              />
              <div className="relative flex-1 rounded-2xl bg-card border border-border p-3.5 shadow-sm">
                <p className="text-xs font-semibold text-foreground leading-relaxed">{mascot.lines.greet[0]}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-4 px-4">
        <div data-tutorial="filters">
          <FilterBar value={filters} onChange={(f) => { playSound("pop"); setFilters(f); }} />
        </div>
        <div data-tutorial="map">
          <IndonesiaMap
            issues={results}
            selectedProvince={filters.province}
            onSelectProvince={(p) => {
              playSound("pop");
              setFilters((f) => ({ ...f, province: p }));
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Batas wilayah: 38 provinsi Indonesia sesuai pemekaran wilayah terbaru. Warna provinsi menunjukkan wilayah yang terdampak isu yang sedang tampil.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-2xl font-bold md:text-3xl">
            {filters.province ? `Isu di ${filters.province}` : "Isu yang bisa kamu jelajahi"}
          </h2>
          <span className="text-sm text-muted-foreground">{results.length} isu</span>
        </div>
        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <p className="font-display text-xl font-bold">Belum ada isu yang cocok</p>
            <p className="mt-1 text-sm text-muted-foreground">Coba ganti provinsi atau kata kunci, atau tekan tombol Reset.</p>
          </div>
        ) : (
          <div data-tutorial="explore" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((i) => <IssueCard key={i.id} issue={i} />)}
          </div>
        )}
      </section>
    </div>
  );
}