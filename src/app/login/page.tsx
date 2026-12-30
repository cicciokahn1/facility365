"use client";

/**
 * Anmeldung und Registrierung.
 *
 * Dieselbe Adresse gilt fuer alle Hauswarte; getrennt werden die Daten ueber
 * das Konto, nicht ueber das Geraet.
 */
import { Suspense, useEffect, useState } from "react";
import { ClipboardCheck, ShieldAlert, Sparkles, Wrench } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth/provider";
import { passwordProblem } from "@/lib/auth/errors";
import { BRAND_LOGO_SRC } from "@/lib/branding/logo";
import { useT, LANGUAGES } from "@/lib/i18n/provider";
import { useSettings, chooseLoginLanguage } from "@/lib/settings/provider";
import { useTrial } from "@/lib/trial/provider";
import Link from "next/link";

type Mode = "signIn" | "signUp" | "reset";

function LoginForm() {
  const t = useT();
  const auth = useAuth();
  const router = useRouter();
  const trial = useTrial();
  const params = useSearchParams();
  const target = params.get("next") || "/dashboard";

  const [mode, setMode] = useState<Mode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (auth.user) router.replace(target);
  }, [auth.user, router, target]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setHint("");
    const weak = mode === "signUp" ? passwordProblem(password) : null;
    const message =
      weak ??
      (mode === "signIn"
        ? await auth.signIn(email.trim(), password)
        : mode === "signUp"
          ? await auth.signUp(email.trim(), password)
          : await auth.requestReset(email.trim()));
    setBusy(false);
    if (message) {
      setError(t(message));
      return;
    }
    if (mode === "signUp") setHint(t("auth.checkMail"));
    if (mode === "reset") setHint(t("auth.resetSent"));
  };

  if (!auth.enabled) {
    return (
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader>
          <CardTitle>{t("auth.signIn")}</CardTitle>
          <CardDescription data-testid="auth-disabled">
            {t("auth.notConfigured")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            className="h-11 w-full"
            data-testid="trial-start"
            onClick={() => {
              trial.start();
              router.replace("/dashboard");
            }}
          >
            {t("trial.start")}
          </Button>
          <p className="text-xs text-muted-foreground">
            {t("trial.noCard")} {t("trial.separate")}
          </p>
          <Button
            variant="outline"
            className="h-11 w-full"
            onClick={() => router.replace("/dashboard")}
          >
            {t("auth.continueLocal")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm shadow-lg" data-testid="login-card">
      <CardHeader>
        <CardTitle>
          {mode === "signIn"
            ? t("auth.signIn")
            : mode === "signUp"
              ? t("auth.signUp")
              : t("auth.resetTitle")}
        </CardTitle>
        <CardDescription>
          {mode === "reset" ? t("auth.resetIntro") : t("auth.intro")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 text-center text-sm">
          <Link className="text-primary underline-offset-4 hover:underline" href="/pricing">
            Preise und Angebot ansehen
          </Link>
          {' · '}
          <Link className="text-primary underline-offset-4 hover:underline" href="/legal">
            AGB und Datenschutz
          </Link>
        </div>
        {mode !== "signUp" ? (
          <button
            type="button"
            data-testid="auth-trial-cta"
            onClick={() => {
              setMode("signUp");
              setError("");
              setHint("");
            }}
            className="mb-4 block w-full rounded-lg border border-primary/30 bg-primary/10 px-4 py-3 text-center text-sm font-medium text-primary hover:bg-primary/15"
          >
            {t("trial.start")} – {t("trial.noCard")}
          </button>
        ) : null}
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="auth-email">{t("auth.email")}</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              className="h-11"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              data-testid="auth-email"
            />
          </div>
          {mode === "reset" ? null : (
            <div className="space-y-2">
              <Label htmlFor="auth-password">{t("auth.password")}</Label>
              <Input
                id="auth-password"
                type="password"
                autoComplete={
                  mode === "signIn" ? "current-password" : "new-password"
                }
                required
                minLength={10}
                className="h-11"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                data-testid="auth-password"
              />
              {mode === "signUp" ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    {t("auth.passwordRule")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("trial.start")} – {t("trial.noCard")}
                  </p>
                </>
              ) : null}
            </div>
          )}

          {error ? (
            <p className="text-sm text-destructive" data-testid="auth-error">
              {error}
            </p>
          ) : null}
          {hint ? (
            <p
              className="rounded-md border border-emerald-600/30 bg-emerald-600/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
              data-testid="auth-hint"
            >
              {hint}
            </p>
          ) : null}

          <Button
            type="submit"
            className="h-11 w-full"
            disabled={busy}
            data-testid="auth-submit"
          >
            {mode === "signIn"
              ? t("auth.signIn")
              : mode === "signUp"
                ? t("auth.signUp")
                : t("auth.resetTitle")}
          </Button>
        </form>

        <Button
          variant="link"
          className="mt-2 w-full"
          onClick={() => {
            setMode(mode === "signUp" ? "signIn" : "signUp");
            setError("");
            setHint("");
          }}
          data-testid="auth-switch"
        >
          {mode === "signUp" ? t("auth.toSignIn") : t("auth.toSignUp")}
        </Button>

        <Button
          variant="link"
          className="w-full"
          onClick={() => {
            setMode(mode === "reset" ? "signIn" : "reset");
            setError("");
            setHint("");
          }}
          data-testid="auth-forgot"
        >
          {mode === "reset" ? t("auth.toSignIn") : t("auth.forgot")}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  const t = useT();
  return (
    <main className="flex min-h-dvh bg-background">
      {/* Marken-Panel: nur auf grossen Bildschirmen sichtbar. */}
      <BrandPanel />

      <div className="relative flex flex-1 flex-col items-center justify-center gap-8 overflow-hidden p-4 sm:p-8">
        {/* Dunkelblauer Farbbalken in Markenfarbe ganz oben. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-primary" />
        {/* Dezenter Hintergrund: auf Mobil sichtbar, auf Desktop vom Marken-Panel abgedeckt. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/25 via-primary/10 to-transparent lg:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl lg:hidden"
        />
        {/* Kompaktes Branding auf kleinen Bildschirmen. */}
        <div className="relative flex flex-col items-center gap-2 text-center lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- statische Marke ohne Groessenwechsel */}
          <img
            src={BRAND_LOGO_SRC}
            alt="Facility365"
            data-testid="login-logo"
            className="h-16 w-auto max-w-[220px] rounded object-contain drop-shadow-sm dark:bg-white/95 dark:p-2"
          />
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Facility Management einfach gemacht
          </p>
        </div>

        <LanguagePicker />

        <div className="relative w-full max-w-sm">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>

        {/* Erklaervideo: kleiner Vorschaubereich, oeffnet gross. */}
        <div className="relative w-full max-w-sm px-4 lg:max-w-md" data-testid="login-video">
          <p className="mb-1.5 text-center text-xs font-medium text-muted-foreground">
            {t("auth.videoIntro")}
          </p>
          <video
            controls
            preload="metadata"
            poster="/help/video/facility365-in-2-minuten.jpg"
            className="aspect-video w-full rounded-xl border shadow-md"
          >
            <source src="/help/video/facility365-in-2-minuten.mp4" type="video/mp4" />
            <track kind="captions" srcLang="de" label="Deutsch" src="/help/video/captions/de.vtt" default />
            <track kind="captions" srcLang="fr" label="Français" src="/help/video/captions/fr.vtt" />
            <track kind="captions" srcLang="it" label="Italiano" src="/help/video/captions/it.vtt" />
            <track kind="captions" srcLang="en" label="English" src="/help/video/captions/en.vtt" />
          </video>
        </div>

        <div className="relative flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground lg:hidden">
          {[
            t("auth.heroReinigung"),
            t("auth.heroPikett"),
          ].map((text) => (
            <span key={text} className="flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-action" />
              {text}
            </span>
          ))}
        </div>

        <p className="relative text-xs text-muted-foreground">
          © {new Date().getFullYear()} Facility365
        </p>
      </div>
    </main>
  );
}

function LanguagePicker() {
  const { settings } = useSettings();
  return (
    <div className="relative flex justify-center gap-1" data-testid="login-language">
      {LANGUAGES.map((language) => (
        <button
          key={language.value}
          type="button"
          onClick={() => chooseLoginLanguage(language.value)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            settings.language === language.value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted"
          }`}
        >
          {language.value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function BrandPanel() {
  const t = useT();
  const features = [
    { icon: Wrench, text: t("auth.heroWartung") },
    { icon: Sparkles, text: t("auth.heroReinigung") },
    { icon: ClipboardCheck, text: t("auth.heroUebergabe") },
    { icon: ShieldAlert, text: t("auth.heroPikett") },
  ];
  return (
    <aside
      className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-b from-primary via-primary to-primary/80 p-10 text-primary-foreground lg:flex xl:w-[55%]"
      data-testid="login-brand"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- statische Marke ohne Groessenwechsel */}
      <img
        src={BRAND_LOGO_SRC}
        alt="Facility365"
        className="h-24 w-auto max-w-[280px] self-start rounded-xl bg-white/95 p-3 object-contain shadow-lg"
      />

      <div className="relative z-10 flex flex-col gap-6">
        <h1 className="max-w-md text-3xl font-bold leading-tight xl:text-4xl">
          {t("auth.heroTitle")}
        </h1>
        <ul className="flex flex-col gap-3">
          {features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Icon className="size-4.5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          {[t("auth.badgeSwiss"), t("auth.badgeDsg"), t("auth.badgeOffline"), t("auth.badgeTrial")].map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element -- Illustration des Marken-Panels */}
      <img
        src="/brand/login-hero.png"
        alt=""
        aria-hidden
        className="relative -mb-10 -mr-10 mt-6 w-full max-w-[560px] self-end rounded-xl object-cover opacity-95 shadow-2xl ring-1 ring-white/20"
      />
    </aside>
  );
}
