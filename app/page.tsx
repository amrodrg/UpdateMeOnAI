import { readFile } from "node:fs/promises";
import path from "node:path";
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
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <header className="mb-10 border-b-4 border-double border-white/25 pb-8">
        <p className="text-sm text-slate-400">
          {new Date(news.generatedAt).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
          {" — "}
          {news.items.length} stories from{" "}
          {new Set(news.items.map((i) => i.sourceName)).size} sources, updated{" "}
          <time dateTime={news.generatedAt}>
            {new Date(news.generatedAt).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              timeZone: "UTC",
            })}{" "}
            UTC
          </time>
        </p>
        <h1 className="mt-6 max-w-4xl font-display text-5xl font-medium leading-[1.02] tracking-tight text-white sm:text-7xl">
          What shipped in AI today
        </h1>
        <p className="mt-5 max-w-xl font-display text-xl italic leading-snug text-slate-300 sm:text-2xl">
          Every story summarized, with a link to the original report.
        </p>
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
