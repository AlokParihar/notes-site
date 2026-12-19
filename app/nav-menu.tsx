"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
import { accountsEnabled, getSupabase } from "@/lib/supabase";
import { useSession } from "@/lib/use-session";
import { FEEDBACK_URL, MILE_URL, POD_URL } from "@/lib/links";

type Item = { label: string; href: string; hint: string; external?: boolean };

// Grouped in the order a student actually uses the site: learn, practise, plan.
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "STUDY",
    items: [
      { label: "Home", href: "/", hint: "Pick your semester and subject" },
      { label: "Search", href: "/search", hint: "Find any topic or question" },
      {
        label: "Archive",
        href: "/archive",
        hint: "DSA practice and interview guides",
      },
    ],
  },
  {
    title: "PRACTISE",
    items: [
      {
        label: "Practice Arena",
        href: "/arena",
        hint: "Aptitude drills, XP and streaks",
      },
      {
        label: "Communication Lab",
        href: "/comm",
        hint: "Speaking and writing practice",
      },
    ],
  },
  {
    title: "PLAN",
    items: [
      {
        label: "To-do list",
        href: "/todo",
        hint: "What to do next, with dates",
      },
    ],
  },
  {
    title: "COLLEGE",
    items: [
      {
        label: "MILE",
        href: MILE_URL,
        hint: "Opens in a new tab",
        external: true,
      },
      {
        label: "POD",
        href: POD_URL,
        hint: "Opens in a new tab",
        external: true,
      },
      {
        label: "Give feedback",
        href: FEEDBACK_URL,
        hint: "Report a mistake or ask for something",
        external: true,
      },
    ],
  },
];

// Top right: "Sign in" when signed out, the account letter + "Sign out" when signed in.
function AccountButton() {
  const session = useSession();
  if (!accountsEnabled || session === "loading") return null;
  const cls =
    "sticker text-sm font-bold rounded-xl px-4 py-1.5 bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)]";
  if (session) {
    return (
      <button onClick={() => getSupabase()?.auth.signOut()} className={cls} title={session.user.email ?? ""}>
        Sign out
      </button>
    );
  }
  return (
    <button
      onClick={() =>
        getSupabase()?.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: window.location.href },
        })
      }
      className="sticker text-sm font-bold rounded-xl px-4 py-1.5 bg-[var(--sage)] text-[var(--on-color)]"
    >
      Sign in
    </button>
  );
}

export default function NavMenu() {
  const [open, setOpen] = useState(false);
  const pointer = useRef<string>("mouse"); // "mouse" opens on hover, "touch" opens on tap

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const hover = (e: React.PointerEvent, on: boolean) => {
    if (e.pointerType === "mouse") setOpen(on);
  };

  return (
    <div className="relative z-40 w-full flex justify-start px-3 pt-3">
      {/* name on top, Menu right under it; hovering either opens the list */}
      <div className="relative flex flex-col items-start gap-2">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="sticker text-sm font-bold bg-[var(--ochre)] text-[var(--on-color)] rounded-xl px-4 py-1.5 tracking-wide"
        >
          {BRAND}
        </Link>
        {/* hover area = only the Menu button and its list, not the name above */}
        <div
          className="relative flex flex-col items-start"
          onPointerEnter={(e) => hover(e, true)}
          onPointerLeave={(e) => hover(e, false)}
        >
          <button
            onPointerDown={(e) => (pointer.current = e.pointerType)}
            onClick={() => {
              if (pointer.current !== "mouse") setOpen((v) => !v);
            }}
            aria-expanded={open}
            aria-controls="site-menu"
            className="sticker text-sm font-bold bg-[var(--bg-raised)] text-[var(--ink)] !border-[var(--rule-bright)] rounded-xl px-4 py-1.5"
          >
            {open ? "✕ Menu" : "☰ Menu"}
          </button>

          {open && (
            <nav
              id="site-menu"
              className="pop-in absolute left-0 top-full pt-2 z-10 w-[min(22rem,calc(100vw-1.5rem))]"
            >
              <div className="max-h-[75vh] overflow-y-auto rounded-[20px] border-2 border-[var(--rule-bright)] bg-[var(--bg-raised)] p-4 shadow-[6px_6px_0_var(--shadow)]">
                {GROUPS.map((g) => (
                  <div key={g.title} className="mb-3 last:mb-0">
                    <p className="px-2 text-xs font-bold tracking-widest text-[var(--label)]">
                      {g.title}
                    </p>
                    <ul className="mt-1">
                      {g.items.map((it) => {
                        const inner = (
                          <>
                            <span className="font-bold text-[var(--ink)]">
                              {it.label}
                              {it.external ? " ↗" : ""}
                            </span>
                            <span className="block text-xs text-[var(--ink-dim)]">
                              {it.hint}
                            </span>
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
                              <Link
                                href={it.href}
                                onClick={() => setOpen(false)}
                                className="block rounded-lg px-2 py-2 hover:bg-[var(--bg-inset)]"
                              >
                                {inner}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
          )}
        </div>
      </div>

      <div className="absolute right-3 top-3">
        <AccountButton />
      </div>

      {/* tap anywhere outside to close (phones) */}
      {open && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 -z-10 cursor-default"
          onClick={() => setOpen(false)}
        />
      )}
    </div>
  );
}
