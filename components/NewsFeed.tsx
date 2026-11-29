"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { isRecent } from "@/lib/recency";
import type { Category, NewsItem } from "@/lib/news-pipeline";

const CATEGORIES: ("All" | Category)[] = ["All", "Models", "Copilot"];

const BADGE_STYLES: Record<Category, string> = {
  Copilot: "bg-cyan-400/15 text-cyan-300 ring-cyan-400/40",
  Models: "bg-violet-400/15 text-violet-300 ring-violet-400/40",
};

const DOT_STYLES: Record<Category, string> = {
  Copilot: "bg-cyan-400",
  Models: "bg-violet-400",
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function NewsFeed({ items, generatedAt }: { items: NewsItem[]; generatedAt: string }) {
  const [category, setCategory] = useState<"All" | Category>("All");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // "/" focuses search, unless the user is already typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const result: Record<Category, number> = { Models: 0, Copilot: 0 };
    for (const item of items) result[item.category]++;
    return result;
  }, [items]);

  const generated = new Date(generatedAt);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        (category === "All" || item.category === category) &&
        (q === "" || `${item.title} ${item.summary}`.toLowerCase().includes(q)),
    );
  }, [items, category, query]);

  // The newest story leads the page when the list is unfiltered.
  const showLead = category === "All" && query.trim() === "" && visible.length > 1;

  const resetFilters = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    // reducedMotion="user" makes Framer Motion skip JS animations when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
    <section aria-label="AI news">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filter by category" className="inline-flex flex-wrap gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/10">
          {CATEGORIES.map((c) => {
            const count = c === "All" ? items.length : counts[c];
            return (
              <button
                key={c}
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  category === c
                    ? "bg-stone-100 text-slate-950 shadow-md shadow-black/20"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {c} <span className="ml-1 tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative sm:w-80">
          <span className="sr-only">Search news</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles and summaries… (press /)"
            className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-300/30"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-slate-400">
          <p>No news matches your filters yet.</p>
          {(category !== "All" || query !== "") && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-full px-4 py-2 text-sm font-medium text-cyan-300 ring-1 ring-cyan-400/40 transition hover:bg-cyan-400/10"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((item, index) => {
              const isLead = showLead && index === 0;
              return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className={`group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur transition hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:border-cyan-300/30 hover:bg-white/[0.07] hover:shadow-2xl hover:shadow-black/20 ${
                  isLead ? "sm:col-span-2 lg:col-span-3 sm:flex-row" : ""
                }`}
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => e.currentTarget.remove()}
                    className={`w-full object-cover ${
                      isLead ? "aspect-[16/9] sm:aspect-auto sm:w-1/2 sm:min-h-72" : "aspect-video"
                    }`}
                  />
                )}
                <div className={`flex flex-1 flex-col p-6 ${isLead ? "sm:p-10" : ""}`}>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${BADGE_STYLES[item.category]}`}
                    >
                      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[item.category]}`} />
                      {item.category}
                    </span>
                    {isRecent(item, generated) && (
                      <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/40">
                        New
                      </span>
                    )}
                  </div>
                  <time dateTime={item.publishedAt} className="text-xs text-slate-500">
                    {formatDate(item.publishedAt)}
                  </time>
                </div>
                <h2
                  className={`font-display font-medium leading-tight text-white ${
                    isLead ? "max-w-3xl text-3xl sm:text-5xl" : "text-2xl"
                  }`}
                >
                  {item.title}
                </h2>
                {item.summary && (
                  <p
                    className={`mt-3 line-clamp-3 flex-1 break-words leading-relaxed text-slate-300 ${
                      isLead ? "max-w-2xl text-base sm:text-lg" : "text-sm"
                    }`}
                  >
                    {item.summary}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-slate-400">
                    <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-semibold uppercase text-slate-200">
                      {item.sourceName.slice(0, 2)}
                    </span>
                    <span className="truncate">{item.sourceName}</span>
                  </span>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-semibold text-cyan-300 transition group-hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Read original <span aria-hidden="true">→</span>
                    <span className="sr-only"> (opens {item.sourceName} in a new tab)</span>
                  </a>
                </div>
                </div>
              </motion.li>
              );
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </section>
    </MotionConfig>
  );
}
