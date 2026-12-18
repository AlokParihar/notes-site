"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { FEEDBACK_URL, MILE_URL, POD_URL } from "@/lib/links";

type Item = { label: string; href: string; hint: string; external?: boolean };

// Grouped in the order a student actually uses the site: learn, practise, plan.
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "STUDY",
    items: [
      { label: "Home", href: "/", hint: "Pick your semester and subject" },
      { label: "Search", href: "/search", hint: "Find any topic or question" },
      { label: "Archive", href: "/archive", hint: "DSA practice and interview guides" },
    ],
  },
  {
    title: "PRACTISE",
    items: [
      { label: "Practice Arena", href: "/arena", hint: "Aptitude drills, XP and streaks" },
      { label: "Communication Lab", href: "/comm", hint: "Speaking and writing practice" },
    ],
  },
  {
    title: "PLAN",
    items: [{ label: "To-do list", href: "/todo", hint: "What to do next, with dates" }],
  },
  {
    title: "COLLEGE",
    items: [
      { label: "MILE", href: MILE_URL, hint: "Opens in a new tab", external: true },
      { label: "POD", href: POD_URL, hint: "Opens in a new tab", external: true },
      { label: "Give feedback", href: FEEDBACK_URL, hint: "Report a mistake or ask for something", external: true },
    ],
  },
];

export default function NavMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="relative z-40 w-full max-w-5xl mx-auto px-6 pt-4 flex items-center justify-between gap-3">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="site-menu"
        className="sticker text-sm font-bold bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)] rounded-xl px-4 py-1.5"
      >
        {open ? "✕ Close" : "☰ Menu"}
      </button>

      <Link
        href="/"
        onClick={() => setOpen(false)}
        className="sticker text-sm font-bold bg-[var(--ochre)] text-[var(--on-color)] rounded-xl px-4 py-1.5 tracking-wide"
      >
        {BRAND}
      </Link>

      {open && (
        <>
          {/* click anywhere outside to close */}
          <button aria-label="Close menu" className="fixed inset-0 z-0 cursor-default" onClick={() => setOpen(false)} />
          <nav
            id="site-menu"
            className="pop-in absolute left-6 right-6 sm:right-auto sm:w-[22rem] top-full mt-2 z-10 max-h-[80vh] overflow-y-auto rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-4 shadow-[6px_6px_0_var(--shadow)]"
          >
            {GROUPS.map((g) => (
              <div key={g.title} className="mb-3 last:mb-0">
                <p className="px-2 text-xs font-bold tracking-widest text-[var(--label)]">{g.title}</p>
                <ul className="mt-1">
                  {g.items.map((it) => {
                    const inner = (
                      <>
                        <span className="font-bold text-[var(--ink)]">
                          {it.label}
                          {it.external ? " ↗" : ""}
                        </span>
                        <span className="block text-xs text-[var(--ink-dim)]">{it.hint}</span>
                      </>
                    );
                    return (
                      <li key={it.label}>
                        {it.external ? (
                          <a
                            href={it.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-2 py-2 hover:bg-[var(--bg-inset)]"
                          >
                            {inner}
                          </a>
                        ) : (
                          <Link href={it.href} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-2 hover:bg-[var(--bg-inset)]">
                            {inner}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
