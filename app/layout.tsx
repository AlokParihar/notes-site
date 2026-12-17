
import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "./globals.css";
import Link from "next/link";
import GoatCounter from "./goatcounter";
import MusicDisc from "./music-disc";
import { YOUTUBE_PLAYLIST, getPlaylistId } from "@/lib/music";
import { FEEDBACK_URL, MILE_URL, POD_URL } from "@/lib/links";

const SITE_URL = "https://notes-site-theta.vercel.app";
const SITE_NAME = "The Inner Sanctum";
const SITE_DESCRIPTION =
  "Syllabus, previous-year papers and notes for RGPV CSE subjects, plus DSA practice and interview guides — worked through once and kept here.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Inner Sanctum — memory map",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_IN",
    title: "The Inner Sanctum — memory map",
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <div className="w-full max-w-5xl mx-auto px-6 pt-4 flex flex-wrap items-center gap-x-3 gap-y-2">

          {/* Top left: Home and college portals */}
          <div className="flex items-center gap-2">

            <Link
              href="/"
              className="sticker shrink-0 text-sm font-bold bg-[var(--blue)] text-[var(--on-color)] rounded-xl px-3.5 py-1.5"
            >
              HOME
            </Link>

            <a
              href={MILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker shrink-0 text-sm font-bold bg-[var(--sage)] text-[var(--on-color)] rounded-xl px-3.5 py-1.5"
            >
              MILE ↗
            </a>

            <a
              href={POD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker shrink-0 text-sm font-bold bg-[var(--mauve)] text-[var(--on-color)] rounded-xl px-3.5 py-1.5"
            >
              POD ↗
            </a>
          </div>

          {/* Search and other navigation */}
          <div className="flex flex-1 min-w-[13rem] items-center justify-end gap-3">

            <form
              action="/search"
              method="get"
              role="search"
              className="flex-1 min-w-0 sm:flex-none"
            >
              <input
                type="search"
                name="q"
                placeholder="search…"
                aria-label="Search the site"
                className="w-full min-w-0 sm:w-60 bg-[var(--bg-raised)] border-2 border-[var(--rule-bright)] rounded-xl px-3.5 py-1.5 text-sm text-[var(--ink)] placeholder:text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
              />
            </form>

            <Link
              href="/arena"
              className="sticker shrink-0 text-sm font-bold bg-[var(--ochre)] text-[var(--on-color)] rounded-xl px-3.5 py-1.5"
            >
              Arena
            </Link>

            <Link
              href="/todo"
              className="sticker shrink-0 text-sm font-bold bg-[var(--blue)] text-[var(--on-color)] rounded-xl px-3.5 py-1.5"
            >
              To-do
            </Link>

            <a
              href={FEEDBACK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="sticker shrink-0 text-sm font-bold bg-[#2a2e37] text-[var(--ink)] rounded-xl px-3.5 py-1.5"
            >
              give feedback ↗
            </a>
          </div>
        </div>

        {children}

        <GoatCounter />
        <MusicDisc />

        <footer className="w-full max-w-5xl mx-auto px-6 py-6 mt-auto border-t border-[var(--rule)]">
          <p className="text-xs leading-relaxed text-[var(--label)]">
            Anonymous visit counts, no cookies.{" "}
            {getPlaylistId(YOUTUBE_PLAYLIST) &&
              "If you press play on the music, YouTube's player loads and may set its own. "}
            <a
              href={MILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--amber)] hover:underline"
            >
              MILE portal ↗
            </a>
            {" · "}
            <a
              href={POD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--amber)] hover:underline"
            >
              POD portal ↗
            </a>
            {" · "}
            Found a mistake or want something added?{" "}
            <a
              href={FEEDBACK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--amber)] hover:underline"
            >
              send feedback →
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
