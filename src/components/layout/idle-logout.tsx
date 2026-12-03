'use client';

/**
 * Automatische Abmeldung bei Inaktivitaet.
 *
 * Nach IDLE_MS ohne Maus-, Tastatur- oder Touch-Aktivitaet wird die Sitzung
 * beendet und die App zeigt die Login-Seite. Fuer Mehrbenutzer-Geraete
 * (Werkhof, Station) bleibt damit kein fremdes Konto offen.
 *
 * Geprueft wird anhand eines Zeitstempels, nicht nur ueber den Timer:
 * Im Hintergrund (gesperrtes Handy, inaktiver Tab) duerfen Timer schlafen;
 * beim Zurueckkommen wird die verstrichene Zeit trotzdem korrekt erkannt.
 * Der Zeitstempel liegt im localStorage: er ueberlebt Browser-Neustarts
 * und wird von allen Tabs geteilt, sonst bliebe eine Sitzung nach dem
 * Schliessen des Browsers auf unbestimmte Zeit angemeldet.
 *
 * Der Effekt darf bei der Hintergrund-Erneuerung der Anmeldung den Zaehler
 * nicht zuruecksetzen: Supabase frischt die Sitzung regelmaessig auf und
 * erzeugt dabei ein neues Benutzerobjekt. Darum haengt der Effekt nur an
 * der Benutzer-ID und der gespeicherte Zeitstempel wird nie beim Einhaengen
 * ueberschrieben - nur echte Eingaben des Benutzers verlaengern die Frist.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/lib/auth/provider';

const IDLE_MS = 30 * 60 * 1000;
const CHECK_MS = 60 * 1000;
const WRITE_MS = 15 * 1000;
const STORAGE_KEY = 'facility365.idle.lastActivity';
const EVENTS: (keyof WindowEventMap)[] = [
  'pointerdown',
  'pointermove',
  'keydown',
  'wheel',
  'touchstart',
];

export function IdleLogout() {
  const { signOut, user } = useAuth();
  const router = useRouter();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    const read = () => {
      try {
        const stored = Number(window.localStorage.getItem(STORAGE_KEY));
        return Number.isFinite(stored) && stored > 0 ? stored : Date.now();
      } catch {
        return Date.now();
      }
    };
    let lastActivity = read();
    let lastWrite = 0;
    let loggingOut = false;

    const logout = () => {
      if (loggingOut) return;
      loggingOut = true;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignorieren */
      }
      void signOut().then(() => router.replace('/login'));
    };

    const check = () => {
      lastActivity = Math.max(lastActivity, read());
      if (Date.now() - lastActivity >= IDLE_MS) logout();
    };

    const reset = () => {
      lastActivity = Date.now();
      if (lastActivity - lastWrite >= WRITE_MS) {
        lastWrite = lastActivity;
        try {
          window.localStorage.setItem(STORAGE_KEY, String(lastActivity));
        } catch {
          /* ignorieren */
        }
      }
    };

    EVENTS.forEach((event) => window.addEventListener(event, reset, { passive: true }));
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    const interval = window.setInterval(check, CHECK_MS);
    return () => {
      EVENTS.forEach((event) => window.removeEventListener(event, reset));
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
      window.clearInterval(interval);
    };
  }, [userId, signOut, router]);

  return null;
}
