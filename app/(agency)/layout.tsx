import type { Metadata } from "next";
import localFont from "next/font/local";
import "ks-design-system/tokens.css";
import "./agency.css";

// The design system's one typeface, in its three weights. No other weight is loaded, so don't ask for one in the CSS.
const sans = localFont({
  src: [
    { path: "../../node_modules/ks-design-system/fonts/IBMPlexSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/ks-design-system/fonts/IBMPlexSans-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../node_modules/ks-design-system/fonts/IBMPlexSans-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--agency-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kaspersimonsen.dev"),
  title: "KS Agency — Websites, AI agents & business software",
  description: "Websites, custom AI agents, business software and digital support for small businesses. KS Agency is a Melbourne digital agency with a Claude Certified Architect leading its AI work.",
  robots: { index: false, follow: false },
};

export default function AgencyLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-AU" className={sans.variable}><body className="agency">{children}</body></html>;
}
