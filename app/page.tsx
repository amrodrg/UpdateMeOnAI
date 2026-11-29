import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import NewsFeed from "@/components/NewsFeed";
import type { NewsItem } from "@/lib/news-pipeline";

interface NewsFile {
  generatedAt: string;
  items: NewsItem[];
}

async function loadNews(): Promise<NewsFile> {
  const raw = await readFile(path.join(process.cwd(), "data", "news.json"), "utf8");
  return JSON.parse(raw) as NewsFile;
}

export default async function Home() {
  const news = await loadNews();
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pt-16">
      <header className="relative mb-14 grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300 ring-1 ring-white/10">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Daily AI briefing
          </p>
          <h1 className="mt-6 font-display text-5xl font-medium leading-[1] tracking-tight text-white sm:text-7xl lg:text-[5.5rem]">
            UpdateMe<span className="text-cyan-300">OnAI</span>
          </h1>
          <p className="mt-6 max-w-xl font-display text-xl italic leading-snug text-slate-300 sm:text-2xl">
            What shipped in AI today, summarized, with a link to every original report.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/learn"
              className="inline-flex items-center rounded-full bg-gradient-to-r from-cyan-400 to-violet-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-violet-500/20 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              Learn to build agents
            </Link>
            <Link
              href="/copilot"
              className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur transition-colors hover:border-cyan-300/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              GitHub Copilot guide
            </Link>
          </div>
        </div>

        <aside aria-label="At a glance" className="grid grid-cols-3 gap-3 rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
          <div className="rounded-2xl bg-white/[0.05] p-4">
            <p className="font-display text-4xl font-medium text-white">{news.items.length}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">Stories</p>
          </div>
          <div className="rounded-2xl bg-white/[0.05] p-4">
            <p className="font-display text-4xl font-medium text-white">{new Set(news.items.map((i) => i.sourceName)).size}</p>
            <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">Sources</p>
          </div>
          <div className="rounded-2xl bg-white/[0.05] p-4">
            <time dateTime={news.generatedAt} className="block font-display text-2xl font-medium leading-tight text-white">
              {new Date(news.generatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
            </time>
            <p className="mt-1 text-xs uppercase tracking-wider text-slate-400">
              Updated{" "}
              {new Date(news.generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC
            </p>
          </div>
        </aside>
      </header>

      <NewsFeed items={news.items} generatedAt={news.generatedAt} />

      <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
        Summaries are excerpts from the original sources. Read the full report via the link on
        each card.{" "}
        <a
          className="text-cyan-300 underline-offset-4 hover:underline"
          href="https://github.com/amrodrg/UpdateMeOnAI"
          target="_blank"
          rel="noopener noreferrer"
        >
          Source on GitHub
        </a>
      </footer>
    </main>
  );
}
