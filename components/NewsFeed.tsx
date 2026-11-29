"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { isRecent } from "@/lib/recency";
import type { Category, NewsItem } from "@/lib/news-pipeline";

const CATEGORIES: ("All" | Category)[] = ["All", "Models", "Copilot"];

const CATEGORY_LABEL: Record<Category, string> = {
  Copilot: "text-cyan-300",
  Models: "text-violet-300",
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
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div role="tablist" aria-label="Filter by category" className="flex gap-6 border-b border-white/10">
          {CATEGORIES.map((c) => {
            const count = c === "All" ? items.length : counts[c];
            return (
              <button
                key={c}
                role="tab"
                aria-selected={category === c}
                onClick={() => setCategory(c)}
                className={`-mb-px border-b-2 pb-2.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                  category === c
                    ? "border-cyan-300 font-semibold text-white"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                {c} <span className="ml-1 tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative mb-1 sm:w-80">
          <span className="sr-only">Search news</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles and summaries… (press /)"
            className="w-full rounded-md border border-white/10 bg-transparent px-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none focus:ring-1 focus:ring-cyan-300/40"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <div className="border-t border-white/10 py-12 text-slate-400">
          <p>No news matches your filters yet.</p>
          {(category !== "All" || query !== "") && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 font-medium text-cyan-300 underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <motion.ul layout>
          <AnimatePresence mode="popLayout">
            {visible.map((item, index) => {
              const isLead = showLead && index === 0;
              return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`group border-t border-white/10 ${
                  isLead ? "border-t-2 border-white/30 py-8 sm:py-10" : "py-5"
                }`}
              >
                <div className={isLead ? "grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center" : "flex gap-5"}>
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => e.currentTarget.remove()}
                    className={
                      isLead
                        ? "aspect-[16/10] w-full rounded-sm object-cover"
                        : "order-2 ml-auto hidden w-36 shrink-0 self-start rounded-sm object-cover aspect-[3/2] sm:block sm:w-44"
                    }
                  />
                )}
                <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-baseline justify-between gap-3 text-xs">
                  <div className="flex items-baseline gap-3">
                    <span className={`font-semibold ${CATEGORY_LABEL[item.category]}`}>{item.category}</span>
                    {isRecent(item, generated) && (
                      <span className="font-semibold text-emerald-300">New</span>
                    )}
                    <span className="text-slate-400">{item.sourceName}</span>
                  </div>
                  <time dateTime={item.publishedAt} className="shrink-0 tabular-nums text-slate-500">
                    {formatDate(item.publishedAt)}
                  </time>
                </div>
                <h2
                  className={`font-display font-medium leading-tight text-white underline-offset-4 decoration-white/0 transition-colors group-hover:decoration-white/40 group-hover:underline ${
                    isLead ? "max-w-3xl text-3xl sm:text-5xl" : "text-xl sm:text-2xl"
                  }`}
                >
                  {item.title}
                </h2>
                {item.summary && (
                  <p
                    className={`mt-2 break-words leading-relaxed text-slate-300 ${
                      isLead ? "line-clamp-4 max-w-2xl text-base sm:text-lg" : "line-clamp-2 text-sm"
                    }`}
                  >
                    {item.summary}
                  </p>
                )}
                <div className="mt-3 text-sm">
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-cyan-300 underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                  >
                    Read original
                    <span className="sr-only"> (opens {item.sourceName} in a new tab)</span>
                  </a>
                </div>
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
