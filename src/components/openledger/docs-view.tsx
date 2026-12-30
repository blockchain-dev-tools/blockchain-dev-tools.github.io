"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Info,
  Search,
  AlertTriangle,
} from "lucide-react";
import {
  OPENLEDGER_DOCS,
  type OpenLedgerDoc,
} from "@/data/openledger-docs";
import { useOpenLedgerLocale } from "@/components/openledger/locale-context";

export function OpenLedgerDocsView({ doc }: { doc: OpenLedgerDoc }) {
  const { locale } = useOpenLedgerLocale();
  const isEn = locale === "en";
  const [query, setQuery] = React.useState("");

  const filteredDocs = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return OPENLEDGER_DOCS;
    return OPENLEDGER_DOCS.filter(
      (d) =>
        d.title.en.toLowerCase().includes(q) ||
        d.title.zh.toLowerCase().includes(q) ||
        d.summary.en.toLowerCase().includes(q) ||
        d.summary.zh.toLowerCase().includes(q)
    );
  }, [query]);

  // Group docs preserving insertion order
  const groups = React.useMemo(() => {
    const map = new Map<string, OpenLedgerDoc[]>();
    for (const item of filteredDocs) {
      const key = isEn ? item.group.en : item.group.zh;
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filteredDocs, isEn]);

  const currentIndex = OPENLEDGER_DOCS.findIndex((d) => d.slug === doc.slug);
  const prevDoc = currentIndex > 0 ? OPENLEDGER_DOCS[currentIndex - 1] : null;
  const nextDoc =
    currentIndex >= 0 && currentIndex < OPENLEDGER_DOCS.length - 1
      ? OPENLEDGER_DOCS[currentIndex + 1]
      : null;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:flex-row">
      {/* Sidebar navigation */}
      <aside className="w-full shrink-0 lg:w-64">
        <div className="sticky top-24 space-y-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? "Filter docs..." : "筛选文档..."}
              className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-emerald-500/60"
            />
          </div>

          <nav className="space-y-5">
            {groups.map(([groupName, items]) => (
              <div key={groupName}>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {groupName}
                </div>
                <ul className="space-y-1">
                  {items.map((item) => {
                    const active = item.slug === doc.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/openledger/docs/${item.slug}`}
                          className={
                            active
                              ? "block rounded-md bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300"
                              : "block rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          }
                        >
                          {isEn ? item.title.en : item.title.zh}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {groups.length === 0 && (
              <p className="text-xs text-muted-foreground">
                {isEn ? "No matching docs." : "没有匹配的文档。"}
              </p>
            )}
          </nav>
        </div>
      </aside>

      {/* Main content */}
      <article className="min-w-0 flex-1">
        <div className="mb-8 border-b border-border pb-6">
          <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <BookOpen className="size-3.5" />
            {isEn ? doc.group.en : doc.group.zh}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {isEn ? doc.title.en : doc.title.zh}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {isEn ? doc.summary.en : doc.summary.zh}
          </p>
        </div>

        <div className="space-y-10">
          {doc.sections.map((sec) => (
            <section key={sec.heading.en} className="space-y-4">
              <h2 className="text-xl font-semibold tracking-tight">
                {isEn ? sec.heading.en : sec.heading.zh}
              </h2>

              {sec.paragraphs &&
                (isEn ? sec.paragraphs.en : sec.paragraphs.zh).map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-7 text-muted-foreground sm:text-base"
                  >
                    {p}
                  </p>
                ))}

              {sec.bullets && (
                <ul className="space-y-2.5 pl-5 text-sm leading-7 text-muted-foreground sm:text-base list-disc">
                  {(isEn ? sec.bullets.en : sec.bullets.zh).map((b, idx) => (
                    <li key={idx}>{b}</li>
                  ))}
                </ul>
              )}

              {sec.code && (
                <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
                  {sec.code.label && (
                    <div className="border-b border-border px-4 py-2 text-xs font-medium text-muted-foreground">
                      {sec.code.label}
                    </div>
                  )}
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground sm:text-[13px]">
                    <code>{sec.code.content}</code>
                  </pre>
                </div>
              )}

              {sec.callout && (
                <div
                  className={
                    sec.callout.tone === "warning"
                      ? "flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200"
                      : "flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-200"
                  }
                >
                  {sec.callout.tone === "warning" ? (
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  ) : (
                    <Info className="mt-0.5 size-4 shrink-0" />
                  )}
                  <span>{isEn ? sec.callout.en : sec.callout.zh}</span>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Prev / Next pagination */}
        <div className="mt-14 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          {prevDoc ? (
            <Link
              href={`/openledger/docs/${prevDoc.slug}`}
              className="group flex flex-col rounded-xl border border-border p-4 transition-colors hover:border-foreground/30"
            >
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <ArrowLeft className="size-3.5" />
                {isEn ? "Previous" : "上一篇"}
              </span>
              <span className="mt-1 font-medium group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {isEn ? prevDoc.title.en : prevDoc.title.zh}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextDoc ? (
            <Link
              href={`/openledger/docs/${nextDoc.slug}`}
              className="group flex flex-col items-end rounded-xl border border-border p-4 text-right transition-colors hover:border-foreground/30"
            >
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                {isEn ? "Next" : "下一篇"}
                <ArrowRight className="size-3.5" />
              </span>
              <span className="mt-1 font-medium group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {isEn ? nextDoc.title.en : nextDoc.title.zh}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </article>
    </div>
  );
}
