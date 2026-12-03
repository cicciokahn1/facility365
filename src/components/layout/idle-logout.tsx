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
 *
 * Zusaetzlich zur Inaktivitaet gilt eine feste Hohestdauer: SESSION_MAX_MS
 * nach der Anmeldung wird auch ein aktives Konto abgemeldet. Der Zeitpunkt
 * der Anmeldung wird beim Einloggen geschrieben. Sitzungen ohne diesen
 * Stempel stammen von vor dieser Regel und enden beim naechsten Aufruf -
 * sonst blieben bestehende Daueranmeldungen fuer immer offen.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/lib/auth/provider';

const IDLE_MS = 30 * 60 * 1000;
const SESSION_MAX_MS = 12 * 60 * 60 * 1000;
const CHECK_MS = 60 * 1000;
const WRITE_MS = 15 * 1000;
const STORAGE_KEY = 'facility365.idle.lastActivity';
const SINCE_KEY = 'facility365.auth.since';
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
    /** Kein gespeicherter Stand heisst: noch keine Eingabe seit der Anmeldung.
     *  Darf nicht als «jetzt aktiv» gelten - sonst wuerde jede Pruefung die
     *  Frist von neuem starten und eine unbenutzte Sitzung nie enden. */
    const read = (): number | null => {
      try {
        const stored = Number(window.localStorage.getItem(STORAGE_KEY));
        return Number.isFinite(stored) && stored > 0 ? stored : null;
      } catch {
        return null;
      }
    };
    const write = (value: number) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(value));
      } catch {
        /* ignorieren */
      }
    };
    const stored = read();
    let lastActivity = stored ?? Date.now();
    /** Fehlt der Zeitstempel ganz, jetzt anlegen - aber nie einen vorhandenen
     *  (allenfalls abgelaufenen) Stand ueberschreiben. */
    if (stored === null) write(lastActivity);
    let lastWrite = 0;
    let loggingOut = false;

    const readSince = (): number | null => {
      try {
        const stored = Number(window.localStorage.getItem(SINCE_KEY));
        return Number.isFinite(stored) && stored > 0 ? stored : null;
      } catch {
        return null;
      }
    };

    const logout = () => {
      if (loggingOut) return;
      loggingOut = true;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
        window.localStorage.removeItem(SINCE_KEY);
      } catch {
        /* ignorieren */
      }
      void signOut().then(() => router.replace('/login'));
    };

    /** Ohne Anmeldestempel: Sitzung von vor dieser Regel - einmalig beenden. */
    if (readSince() === null || Date.now() - (readSince() ?? 0) >= SESSION_MAX_MS) {
      logout();
      return;
    }

    const check = () => {
      const since = readSince();
      if (since === null || Date.now() - since >= SESSION_MAX_MS) {
        logout();
        return;
      }
      const current = read();
      if (current !== null) lastActivity = Math.max(lastActivity, current);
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
