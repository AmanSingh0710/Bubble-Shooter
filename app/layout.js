import "./globals.css";
import Script from "next/script";

export const metadata = {
  metadataBase: new URL("https://bubble-shooter-game.vercel.app"),
  title: {
    default: "Bubble Shooter — A little pop of joy",
    template: "%s | Bubble Shooter",
  },
  description: "Aim, match, and pop your way through 100 levels of colorful Bubble Shooter fun. Play free on desktop and mobile.",
  other: {
  "google-adsense-account": "ca-pub-5778194613505778",
},
  openGraph: {
    title: "Bubble Shooter — A little pop of joy",
    description: "A colorful, free-to-play bubble popping arcade game.",
    url: "https://bubble-shooter-game.vercel.app",
    siteName: "Bubble Shooter",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Bubble Shooter", description: "Pop into a little arcade joy." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "VideoGame",
              name: "Bubble Shooter",
              description: "A colorful, free-to-play bubble shooter with classic, time attack, daily challenge, and endless modes.",
              genre: ["Arcade", "Puzzle"],
              gamePlatform: ["Web browser", "Mobile web"],
              applicationCategory: "GameApplication",
              isAccessibleForFree: true,
            }),
          }}
        />
      </body>
    </html>
  );
}
