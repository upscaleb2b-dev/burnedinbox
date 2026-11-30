import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import OutboundTracker from "@/components/OutboundTracker";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://burnedinbox.com"),
  title: {
    default: "Burned Inbox — Email Deliverability & Inbox Placement Tester",
    template: "%s — BurnedInbox",
  },
  description: "Free cold email placement tester. Check if your emails land in the inbox or spam, and run SPF, DKIM, DMARC and blacklist checks — no account required.",
  applicationName: "BurnedInbox",
  keywords: "inbox placement test, cold email deliverability, email spam test, email deliverability checker, SPF DKIM DMARC checker, email blacklist check, burned domain, sender reputation",
  authors: [{ name: "BurnedInbox", url: "https://burnedinbox.com" }],
  creator: "BurnedInbox",
  publisher: "BurnedInbox",
  category: "technology",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    title: "Burned Inbox — Is Your Email Landing in Spam?",
    description: "Free cold email placement tester with SPF, DKIM, DMARC and blacklist checks. See where your email lands before your campaigns pay for it.",
    url: "https://burnedinbox.com",
    siteName: "Burned Inbox",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Burned Inbox — Is Your Email Landing in Spam?",
    description: "Free cold email placement tester with SPF, DKIM, DMARC and blacklist checks.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: {
    icon: [
      { url: "/favicon.ico",    sizes: "any" },
      { url: "/favicon.svg",    type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/icon.png", sizes: "64x64", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <OutboundTracker />
        {/* Google tag (gtag.js) */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-GH6YRN6LNR" strategy="afterInteractive" />
        <Script id="gtag-init" strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-GH6YRN6LNR');gtag('config','G-E7DJJB6E4D');`,
          }}
        />
        {/* Meta Pixel */}
        <Script id="fb-pixel" strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1825568108268829');fbq('track','PageView');`,
          }}
        />
        <noscript>
          <img height="1" width="1" style={{ display:"none" }} src="https://www.facebook.com/tr?id=1825568108268829&ev=PageView&noscript=1" alt="" />
        </noscript>
        {/* X (Twitter) Pixel */}
        <Script id="x-pixel" strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');twq('config','r5gy0');`,
          }}
        />
        {/* Google Tag Manager and the OpenAI ads pixel: the same ids as
            warminboxes.com, so a visitor is one audience across every site.
            The second gtag config above sends page views to the warminboxes.com
            GA4 property too, where the order is placed. */}
        <Script id="gtm" strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-N4S35S8Z');`,
          }}
        />
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-N4S35S8Z" height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
        <Script id="openai-pixel" strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(w,d){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var s=d.createElement('script');s.async=true;s.src='https://bzrcdn.openai.com/sdk/oaiq.min.js';d.head.appendChild(s)}(window,document);oaiq("init",{pixelId:"KWLAA4TJp59qW7nXZQF1kw"});`,
          }}
        />
      </body>
    </html>
  );
}
