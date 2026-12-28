/**
 * Oeffentliche Startseite: was Facility365 ist, fuer wen es gemacht ist.
 * Die eigentliche Arbeit geschieht in der App unter /dashboard.
 */
import Link from 'next/link';
import {
  Building2,
  ClipboardCheck,
  HeartPulse,
  Home,
  Landmark,
  QrCode,
  School,
  ShieldCheck,
  Smartphone,
  Users,
  WifiOff,
} from 'lucide-react';

import { SUPPORT_EMAIL } from '@/lib/branding/support';

const roles = [
  {
    icon: Home,
    title: 'Hauswarte',
    text: 'Schäden, Aufträge und Kontrollen direkt vor Ort erfassen – mit dem Handy, auch ohne Internet im Keller.',
  },
  {
    icon: Building2,
    title: 'Liegenschaftsverwaltungen',
    text: 'Alle Liegenschaften, Wartungen und Verträge an einem Ort. Mieter melden Schäden per QR-Code – ohne Anmelden.',
  },
  {
    icon: HeartPulse,
    title: 'Altersheime und Pflege',
    text: 'Betreiberpflichten nachweisen: Legionellen, FI-Schutzschalter, Brandschutz – mit Erinnerung vor dem Termin.',
  },
  {
    icon: School,
    title: 'Schulen und Institutionen',
    text: 'Spielplatzkontrollen, Reinigungspläne und Schlüsselverwaltung einfach dokumentiert.',
  },
  {
    icon: Landmark,
    title: 'Gemeinden',
    text: 'Öffentliche Gebäude, Infrastruktur und Pikett übersichtlich im Griff – Nachweise jederzeit abrufbar.',
  },
  {
    icon: Users,
    title: 'Technische Dienste',
    text: 'Aufträge planen, Rapporte schreiben, Zeiten erfassen und Rechnungen mit QR-Einzahlungsschein stellen.',
  },
];

const benefits = [
  {
    icon: Smartphone,
    title: 'Einfach wie ein Handy',
    text: 'Keine Schulung nötig. Gemacht von einem Hauswart mit fast 20 Jahren Praxis – für Menschen, die arbeiten statt klicken.',
  },
  {
    icon: WifiOff,
    title: 'Funktioniert offline',
    text: 'Auch im Heizungskeller ohne Empfang. Alles wird nachgeholt, sobald das Handy wieder Netz hat.',
  },
  {
    icon: QrCode,
    title: 'QR-Codes im Gebäude',
    text: 'Anlage scannen – Kontrolle, Wartung oder Schaden sofort erfassen. Mieter melden Schäden ohne Login.',
  },
  {
    icon: ShieldCheck,
    title: 'Sicher und geschützt',
    text: 'Jede Organisation sieht nur ihre eigenen Daten. Tägliche automatische Sicherung inklusive.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Kopfzeile */}
      <header className="sticky top-0 z-10 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/facility365-logo.png" alt="Facility365" className="h-9 w-auto" />
          <span className="text-lg font-bold text-[#1E2A5A]">Facility365</span>
          <nav className="ml-auto flex items-center gap-2">
            <Link
              href="/pricing"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Preise
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-[#1E2A5A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16204a]"
            >
              Anmelden
            </Link>
          </nav>
        </div>
      </header>

      {/* Titelbereich */}
      <section className="bg-[#1E2A5A] text-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <h1 className="max-w-2xl text-3xl font-bold leading-tight sm:text-5xl">
            Die einfache Software für Hauswarte und Liegenschaften
          </h1>
          <p className="mt-5 max-w-xl text-lg text-blue-100">
            Schäden, Aufträge, Wartungen und Kontrollen – alles an einem Ort,
            verständlich ohne Schulung. Aus der Praxis, für die Praxis.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-white px-6 py-3 text-base font-semibold text-[#1E2A5A] hover:bg-blue-50"
            >
              Kostenlos testen
            </Link>
            <Link
              href="/pricing"
              className="rounded-xl border border-white/40 px-6 py-3 text-base font-semibold text-white hover:bg-white/10"
            >
              Preise ansehen
            </Link>
          </div>
        </div>
      </section>

      {/* Fuer wen */}
      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold text-[#1E2A5A]">Für wen ist Facility365?</h2>
        <p className="mt-2 text-slate-600">
          Finden Sie sich in 5 Sekunden wieder:
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <div key={role.title} className="rounded-2xl border bg-slate-50 p-5">
              <role.icon className="size-7 text-[#1E2A5A]" aria-hidden />
              <h3 className="mt-3 font-semibold">{role.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{role.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Staerken */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h2 className="text-2xl font-bold text-[#1E2A5A]">Warum Facility365?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="flex gap-4 rounded-2xl border bg-white p-5">
                <benefit.icon className="size-7 shrink-0 text-[#1E2A5A]" aria-hidden />
                <div>
                  <h3 className="font-semibold">{benefit.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{benefit.text}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 flex items-center gap-2 text-sm text-slate-500">
            <ClipboardCheck className="size-4 shrink-0" aria-hidden />
            Über 40 Bereiche: von der Reinigung über den Pikettdienst bis zur Rechnung mit QR-Einzahlungsschein.
          </p>
        </div>
      </section>

      {/* Erklaervideo */}
      <section className="mx-auto max-w-5xl px-4 pb-14">
        <h2 className="text-2xl font-bold text-[#1E2A5A]">Die App in 5 Minuten erleben</h2>
        <p className="mt-2 text-slate-600">
          Ein kompletter Auftrag von der Meldung bis zur Rechnung – in der echten App aufgenommen.
        </p>
        <div className="mt-6 overflow-hidden rounded-2xl border shadow-lg">
          <video
            controls
            preload="metadata"
            poster="/help/video/facility365-in-2-minuten.jpg"
            className="aspect-video w-full bg-black"
            data-testid="landing-video"
          >
            <source src="/help/video/facility365-in-2-minuten.mp4" type="video/mp4" />
            <track kind="captions" srcLang="de" label="Deutsch" src="/help/video/captions/de.vtt" default />
          </video>
        </div>
      </section>

      {/* Aufruf */}
      <section className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-[#1E2A5A]">In 2 Minuten starten</h2>
        <p className="mx-auto mt-3 max-w-lg text-slate-600">
          Registrieren, auf «Beispieldaten laden» klicken – und die App mit einem
          realistischen Beispiel erleben. Ohne Kreditkarte, ohne Verpflichtung.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-[#1E2A5A] px-8 py-3 text-base font-semibold text-white hover:bg-[#16204a]"
        >
          Jetzt kostenlos testen
        </Link>
      </section>

      {/* Fusszeile */}
      <footer className="border-t bg-slate-50">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-slate-500">
          <span>© Facility365 · Region Solothurn, Schweiz</span>
          <Link href="/legal" className="hover:text-slate-800">Rechtliches</Link>
          <Link href="/pricing" className="hover:text-slate-800">Preise</Link>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-slate-800">Kontakt</a>
        </div>
      </footer>
    </div>
  );
}
