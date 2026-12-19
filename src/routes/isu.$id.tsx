import { useEffect } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { getIssue } from "@/data/issues";
import { CATEGORY_LABEL, STATUS_HELP } from "@/data/types";
import { formatDate } from "@/lib/filters";
import { recordArticleRead } from "@/lib/gamification";
import { CategoryBadge, StatusBadge } from "@/components/Badges";
import { MascotBubble } from "@/components/MascotBubble";
import { useMascot } from "@/lib/mascot";

export const Route = createFileRoute("/isu/$id")({
  loader: ({ params }) => {
    const issue = getIssue(params.id);
    if (!issue) throw notFound();
    return { issue };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.issue.headline} — NUSASCOPE` },
          { name: "description", content: loaderData.issue.summary },
          { property: "og:title", content: loaderData.issue.headline },
          { property: "og:description", content: loaderData.issue.summary },
          { property: "og:type", content: "article" },
        ]
      : [{ title: "Isu tidak ditemukan: NUSASCOPE" }, { name: "robots", content: "noindex" }],
  }),
  component: IssuePage,
});

function IssuePage() {
  const { issue } = Route.useLoaderData();
  const { mascot } = useMascot();

  useEffect(() => {
    const wordCount = issue.article.join(" ").split(/\s+/).filter(Boolean).length;
    const estMinutes = Math.max(1, Math.ceil(wordCount / 180));
    recordArticleRead({
      id: issue.id,
      title: issue.headline,
      category: CATEGORY_LABEL[issue.category] || issue.category,
      minutes: estMinutes,
    });
  }, [issue.id, issue.headline, issue.category, issue.article]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-brand-red"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke peta
      </Link>
      <div className="mt-5 flex flex-wrap gap-2">
        <CategoryBadge c={issue.category} />
        <StatusBadge s={issue.status} />
      </div>
      <h1 className="mt-3 text-3xl font-black leading-tight md:text-5xl">{issue.headline}</h1>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-foreground">Lokasi</dt>
          <dd>{issue.locationLabel}</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Tanggal peristiwa</dt>
          <dd>{formatDate(issue.eventDate)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-foreground">Terakhir dicek</dt>
          <dd>{formatDate(issue.lastChecked)}</dd>
        </div>
      </dl>

      <div className="mt-5 rounded-2xl border border-border bg-mist/60 p-4 text-sm">
        <p className="font-semibold">Status: {STATUS_HELP[issue.status]}</p>
      </div>

      {issue.images && issue.images.length > 0 && (
        <div
          className={`mt-6 grid gap-4 ${
            issue.images.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
          }`}
        >
          {issue.images.map((img, idx) => (
            <figure
              key={idx}
              className="overflow-hidden rounded-xl border border-border bg-card text-left shadow-soft"
            >
              <div className="h-48 w-full overflow-hidden bg-muted">
                <img
                  src={img.url}
                  alt={img.caption || issue.headline}
                  className="h-full w-full object-cover transition-transform hover:scale-105"
                />
              </div>
              {img.caption && (
                <figcaption className="border-t border-border bg-muted/30 p-2.5 text-[11px] leading-relaxed text-muted-foreground">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}

      {mascot && (
        <div className="mt-6">
          <MascotBubble
            size="sm"
            message={mascot.lines.article[issue.id.length % mascot.lines.article.length]!}
          />
        </div>
      )}

      <div className="article-prose mt-8">
        {issue.article.map((p, idx) =>
          p.startsWith("## ") ? <h3 key={idx}>{p.slice(3)}</h3> : <p key={idx}>{p}</p>,
        )}
        <h3>Apa hubungannya dengan Indonesia Emas 2045?</h3>
        <p>{issue.emas2045}</p>
      </div>

      <section className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <ShieldCheck className="h-5 w-5 text-brand-red" /> Sumber & verifikasi
        </h2>
        {mascot && (
          <div className="mt-4">
            <MascotBubble size="sm" message={mascot.lines.source} />
          </div>
        )}
        <ul className="mt-4 space-y-3">
          {issue.sources.map((s) => (
            <li key={s.url + s.name} className="rounded-xl border border-border p-3 text-sm">
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 font-semibold hover:text-brand-red"
              >
                {s.name} <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <p className="text-xs text-muted-foreground">
                Jenis: {s.kind}
                {s.note ? ` · ${s.note}` : ""}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3">
          <div>
            <dt className="font-semibold">Tanggal peristiwa</dt>
            <dd>{formatDate(issue.eventDate)}</dd>
          </div>
          <div>
            <dt className="font-semibold">Publikasi awal</dt>
            <dd>{formatDate(issue.publishedAt)}</dd>
          </div>
          <div>
            <dt className="font-semibold">Pengecekan konten</dt>
            <dd>{formatDate(issue.lastChecked)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">{issue.verificationNote}</p>
      </section>

      <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl bg-navy p-8 text-center text-primary-foreground">
        <p className="font-display text-2xl font-bold">Sudah paham ceritanya?</p>
        <p className="opacity-80">Uji pemahamanmu lewat 3 pertanyaan singkat.</p>
        <Link
          to="/kuis/$id"
          params={{ id: issue.id }}
          className="mt-2 rounded-xl bg-brand-red px-6 py-3 font-bold text-accent-foreground hover:opacity-90"
        >
          Mulai kuis
        </Link>
      </div>
    </article>
  );
}