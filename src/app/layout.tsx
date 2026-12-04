import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { ServiceWorker } from "@/components/layout/service-worker";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth/provider";
import { DataProvider } from "@/lib/data/store";
import { SettingsProvider } from "@/lib/settings/provider";
import { TrialProvider } from "@/lib/trial/provider";

import "./globals.css";

const sans = Inter({
  variable: "--font-sans-app",
  subsets: ["latin"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-mono-app",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Facility365",
  description:
    "Schweizer Facility-Management-Software für Hauswarte, Gemeinden und KMU.",
  manifest: "/manifest.webmanifest",
  applicationName: "Facility365",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Facility365",
  },
  icons: {
    icon: [{ url: "/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0e3255" },
  ],
};

/**
 * Abgelaufene Anmeldung entsorgen, bevor die App ueberhaupt startet.
 *
 * Laueft als erster Code jeder Seite, unabhaengig davon, ob React, die
 * Datenbank oder einzelne Bausteine fehlerfrei arbeiten: Wer laenger als
 * zwoelf Stunden angemeldet ist (oder eine Sitzung von vor dieser Regel
 * hat, erkennbar am fehlenden Anmeldestempel), dessen Anmeldeschluessel
 * werden hier restlos geloescht. Danach verlangt die App von sich aus
 * eine neue Anmeldung. Oeffentliche Seiten (Mieter-Meldung, Preise)
 * bleiben davon unberuehrt bedienbar.
 */
const SESSION_EXPIRY_SNIPPET = `(function () {
  try {
    var since = Number(window.localStorage.getItem('facility365.auth.since'));
    var hasStamp = Number.isFinite(since) && since > 0;
    /* Die Anmeldung liegt in Cookies (sb-...-auth-token, bei groessen
       Schluesseln in Stuecken .0/.1); aeltere Staende koennen noch im
       Browser-Speicher liegen. Beide Orte werden geprueft. */
    var tokenKeys = [];
    for (var i = 0; i < window.localStorage.length; i++) {
      var key = window.localStorage.key(i);
      if (key && key.indexOf('sb-') === 0 && key.indexOf('auth-token') !== -1) tokenKeys.push(key);
    }
    var cookieNames = [];
    (document.cookie || '').split(';').forEach(function (entry) {
      var name = entry.split('=')[0].trim();
      if (name.indexOf('sb-') === 0 && name.indexOf('auth-token') !== -1) cookieNames.push(name);
    });
    if (tokenKeys.length === 0 && cookieNames.length === 0) return;
    /* Ohne Stempel: alte Sitzung von vor der Regel. Eine gestempelte
       Sitzung bleibt bei aktiver Nutzung unbegrenzt bestehen; der normale
       IdleLogout beendet sie nach 30 Minuten ohne Eingabe. */
    var expired = !hasStamp;
    if (!expired) return;
    tokenKeys.forEach(function (key) { window.localStorage.removeItem(key); });
    cookieNames.forEach(function (name) {
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
    window.localStorage.removeItem('facility365.auth.since');
    window.localStorage.removeItem('facility365.idle.lastActivity');
  } catch (error) {
    /* Speicher nicht erreichbar: die App entscheidet selbst. */
  }
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${mono.variable} font-sans antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: SESSION_EXPIRY_SNIPPET }} />
        <AuthProvider>
          <TrialProvider>
            <SettingsProvider>
              <DataProvider>{children}</DataProvider>
            </SettingsProvider>
          </TrialProvider>
        </AuthProvider>
        <Toaster position="top-center" richColors />
        <ServiceWorker />
      </body>
    </html>
  );
}
