import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark, Calendar, MapPin } from "lucide-react";
import type { Issue } from "@/data/types";
import { formatDate } from "@/lib/filters";
import { isIssueBookmarked, toggleBookmarkId } from "@/lib/bookmarks";
import { playSound } from "@/lib/sound";
import { CategoryBadge, StatusBadge } from "./Badges";

export function IssueCard({ issue }: { issue: Issue }) {
  const [saved, setSaved] = useState<boolean>(() => isIssueBookmarked(issue.id));

  useEffect(() => {
    const syncSaved = () => setSaved(isIssueBookmarked(issue.id));
    syncSaved();
    window.addEventListener("bookmarks-updated", syncSaved);
    return () => window.removeEventListener("bookmarks-updated", syncSaved);
  }, [issue.id]);

  const handleBookmarkClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleBookmarkId(issue.id);
    setSaved(res.bookmarked);
    playSound(res.bookmarked ? "open" : "pop");
  };

  return (
    <Link
      to="/isu/$id"
      params={{ id: issue.id }}
      className="card-lift group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge c={issue.category} />
          <StatusBadge s={issue.status} />
        </div>

        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={saved ? "Hapus dari bookmark" : "Simpan ke bookmark"}
          title={saved ? "Tersimpan di Bookmark" : "Simpan untuk dibaca nanti"}
          className={`no-global-sound inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
            saved
              ? "border-amber-400/70 bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
              : "border-border bg-background/80 text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      <h3 className="text-lg font-bold leading-snug group-hover:text-brand-red">{issue.headline}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{issue.summary}</p>

      <div className="mt-auto flex flex-col gap-1 pt-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5" />
          {issue.locationLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          Peristiwa: {formatDate(issue.eventDate)}
        </span>
      </div>
    </Link>
  );
}