import type { Metadata } from "next";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "./globals.css";
import GoatCounter from "./goatcounter";
import NavMenu from "./nav-menu";
import AuthSync from "./auth-sync";

const SITE_URL = "https://notes-site-theta.vercel.app";
const SITE_NAME = "The Inner Sanctum";
const SITE_DESCRIPTION =
  "Syllabus, previous-year papers and notes for RGPV CSE subjects, plus DSA practice and interview guides — worked through once and kept here.";

export const metadata: Metadata = {
  // Lets pages use relative URLs for link previews.
  metadataBase: new URL(SITE_URL),
  // Pages that set a title get " | The Inner Sanctum" added; the homepage uses `default`.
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
        <NavMenu />
        {children}
        <AuthSync />
        <GoatCounter />
      </body>
    </html>
  );
}
