"""Nimmt die lange Hilfe-Demo «Facility365 Schritt fuer Schritt» auf (Playwright → WebM)."""
import asyncio, os, shutil, glob, json
from PIL import Image, ImageDraw, ImageFilter
from playwright.async_api import async_playwright

BASE = "http://localhost:3011"
RAW = "/home/ubuntu/deploy/demo_raw_long"
PHOTO = "/home/ubuntu/deploy/demo_photo.jpg"
W, H = 1280, 720
shutil.rmtree(RAW, ignore_errors=True)
os.makedirs(RAW, exist_ok=True)

img = Image.new("RGB", (960, 720), (236, 233, 226))
d = ImageDraw.Draw(img)
for i in range(6):
    d.ellipse((260 - i * 30, 180 - i * 20, 700 + i * 30, 520 + i * 20), fill=(190 - i * 6, 170 - i * 8, 140 - i * 10))
img = img.filter(ImageFilter.GaussianBlur(14))
d = ImageDraw.Draw(img)
d.rectangle((0, 660, 960, 720), fill=(120, 110, 95))
img.save(PHOTO, quality=85)

OVERLAY_JS = """
(() => {
  try { localStorage.setItem('facility365.tour.seen', '1'); } catch (e) {}
  if (document.getElementById('f365-demo')) return;
  const root = document.createElement('div');
  root.id = 'f365-demo';
  root.innerHTML = `
  <style>
    #f365-demo * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    #f365-sub { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); max-width: 82%; z-index: 99998;
      background: rgba(15,23,42,.88); color: #fff; font-size: 26px; line-height: 1.3; font-weight: 500; padding: 14px 26px;
      border-radius: 14px; text-align: center; opacity: 0; transition: opacity .45s ease; pointer-events: none; box-shadow: 0 8px 30px rgba(0,0,0,.25); }
    #f365-sub.on { opacity: 1; }
    #f365-cur { position: fixed; z-index: 99999; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%;
      background: rgba(37,99,235,.35); border: 3px solid #2563eb; pointer-events: none; transition: left .7s cubic-bezier(.4,0,.2,1), top .7s cubic-bezier(.4,0,.2,1), transform .15s; left: -100px; top: -100px; }
    #f365-cur.click { transform: scale(.6); background: rgba(37,99,235,.7); }
    #f365-card { position: fixed; inset: 0; z-index: 99997; background: linear-gradient(135deg,#0f172a,#1e3a8a); color: #fff;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; opacity: 0; transition: opacity .6s ease; pointer-events: none; }
    #f365-card.on { opacity: 1; }
    #f365-card h1 { font-size: 64px; font-weight: 700; margin: 0; letter-spacing: -.02em; }
    #f365-card p { font-size: 30px; margin: 0; opacity: .85; }
    #f365-card .step { font-size: 22px; opacity: .7; margin-top: 30px; }
    #f365-chapter { position: fixed; top: 18px; left: 50%; transform: translateX(-50%); z-index: 99998; background: #2563eb; color: #fff;
      font-size: 18px; font-weight: 600; padding: 8px 18px; border-radius: 999px; opacity: 0; transition: opacity .4s; pointer-events: none; }
    #f365-chapter.on { opacity: 1; }
  </style>
  <div id="f365-card"><h1></h1><p></p><div class="step"></div></div>
  <div id="f365-chapter"></div>
  <div id="f365-sub"></div>
  <div id="f365-cur"></div>`;
  document.body.appendChild(root);
})();
"""


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(
            viewport={"width": W, "height": H}, device_scale_factor=1, locale="de-CH",
            record_video_dir=RAW, record_video_size={"width": W, "height": H},
        )
        page = await ctx.new_page()
        await page.add_init_script(OVERLAY_JS)
        await page.goto(f"{BASE}/dashboard", wait_until="networkidle")
        if "/login" in page.url:
            await page.get_by_text("Lokal weiterarbeiten").click()
            await page.wait_for_url("**/dashboard")
        await page.wait_for_timeout(3000)
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(1500)

        state = {"sub": None, "chapter": None, "card": None}
        marks = []
        t0 = asyncio.get_event_loop().time()

        def now_ms():
            return int((asyncio.get_event_loop().time() - t0) * 1000)

        async def ensure():
            await page.evaluate(OVERLAY_JS)
            await page.evaluate(
                """([s,c,card]) => {
                  const sub = document.getElementById('f365-sub'); sub.textContent = s || ''; sub.classList.toggle('on', !!s);
                  const ch = document.getElementById('f365-chapter'); ch.textContent = c || ''; ch.classList.toggle('on', !!c);
                  const cd = document.getElementById('f365-card'); cd.classList.toggle('on', !!card);
                }""",
                [state["sub"], state["chapter"], state["card"]],
            )

        async def sub(text, hold=0):
            state["sub"] = text
            marks.append((now_ms(), text))
            await ensure()
            if hold:
                await page.wait_for_timeout(hold)

        async def chapter(text):
            state["chapter"] = text
            await ensure()

        async def card(title, text, step="", hold=3600):
            state["card"] = True
            state["sub"] = None
            await ensure()
            await page.evaluate(
                """([t,p,s]) => { const c = document.getElementById('f365-card'); c.querySelector('h1').textContent = t; c.querySelector('p').textContent = p; c.querySelector('.step').textContent = s; c.classList.add('on'); }""",
                [title, text, step],
            )
            marks.append((now_ms(), f"{title} – {text}"))
            await page.wait_for_timeout(hold)
            state["card"] = False
            await page.evaluate("document.getElementById('f365-card').classList.remove('on')")
            await page.wait_for_timeout(700)

        async def move_to(locator):
            box = await locator.bounding_box()
            if not box:
                return None
            x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
            await page.evaluate("([x,y]) => { const c = document.getElementById('f365-cur'); c.style.left = x+'px'; c.style.top = y+'px'; }", [x, y])
            await page.wait_for_timeout(900)
            return x, y

        async def click(locator, wait=1400):
            try:
                await locator.first.wait_for(state="visible", timeout=6000)
            except Exception:
                print("skip missing", locator)
                return None
            locator = locator.first
            await locator.scroll_into_view_if_needed()
            await page.wait_for_timeout(300)
            pos = await move_to(locator)
            await page.evaluate("document.getElementById('f365-cur').classList.add('click')")
            await page.wait_for_timeout(150)
            await locator.click()
            await page.wait_for_timeout(150)
            await ensure()
            await page.evaluate("document.getElementById('f365-cur').classList.remove('click')")
            await page.wait_for_timeout(wait)
            return pos

        async def type_into(locator, text):
            if await click(locator, 300) is None:
                return
            await locator.first.press_sequentially(text, delay=55)
            await page.wait_for_timeout(700)

        async def goto(path, wait=1600):
            state["sub"] = None
            await page.goto(f"{BASE}{path}", wait_until="networkidle")
            await ensure()
            await page.wait_for_timeout(wait)

        # ---------- Intro ----------
        await card("Facility365", "Schritt für Schritt erklärt", "Ein kompletter Auftrag von der Meldung bis zur Rechnung", 4200)

        # ---------- Schritt 1: Dashboard ----------
        await chapter("Schritt 1: Dashboard")
        await goto("/dashboard", 900)
        await sub("Nach dem Anmelden landest du auf dem Dashboard – dein Startpunkt jeden Tag.", 4200)
        await sub("Oben vier Kennzahlen: offene Aufträge, fällige Wartungen, offene und kritische Schäden.", 4200)
        await sub("Darunter die Schnellaktionen – ein Tipp genügt, um eine Aufgabe zu öffnen.", 3400)

        # ---------- Schritt 2: Schaden melden ----------
        await chapter("Schritt 2: Schaden melden")
        await sub("Ein Mieter oder du meldest einen Schaden. Wir tippen auf «Neuer Schaden».", 2600)
        await click(page.locator('a[href*="/damages?new=1"]').first, 1600)
        await sub("Jetzt das Formular ausfüllen: zuerst den Titel – kurz und klar.", 2400)
        await type_into(page.locator("#field-title"), "Wasserfleck Decke Zimmer 204")
        desc = page.locator("#field-description")
        if await desc.count():
            await sub("Dann die Beschreibung – was ist passiert, wo genau.", 2400)
            await type_into(desc, "Feuchte Stelle an der Decke, tropft bei Regen.")
        await sub("Ort und Liegenschaft wählen, Priorität setzen – und speichern.", 2600)
        await click(page.locator('[data-testid="form-save"]'), 2200)
        await page.wait_for_url("**/damages/*")
        await ensure()
        await sub("Fertig. Der Schaden ist erfasst und sofort für das ganze Team sichtbar.", 3000)

        # ---------- Schritt 3: Auftrag ----------
        await chapter("Schritt 3: Auftrag erstellen")
        await sub("Direkt aus dem Schaden wird mit einem Klick ein Auftrag erstellt.", 2600)
        await click(page.locator('[data-testid="follow-up-order"]').first, 2200)
        await sub("Liegenschaft, Gebäude und Beschreibung werden automatisch übernommen – nichts doppelt eintragen.", 3600)

        # ---------- Schritt 4: Mitarbeiter ----------
        await chapter("Schritt 4: Zuständig zuweisen")
        await sub("Jetzt den zuständigen Mitarbeiter eintragen: «Bearbeiten» öffnen.", 2600)
        await click(page.locator('[data-testid="edit-entity"]').first, 1500)
        more = page.get_by_role("button", name="Weitere Angaben anzeigen")
        if await more.count():
            await click(more, 900)
        rel = page.locator('[data-testid="relation-users"]').first
        if await rel.count():
            await sub("Beim Feld «Zuständig» einen Mitarbeiter auswählen.", 2400)
            await click(rel, 900)
            opts = page.locator('[role="option"]:not([data-testid^="relation-create"])')
            n = await opts.count()
            if n > 1:
                await click(opts.nth(1), 800)
            else:
                await page.keyboard.press("Escape")
        await sub("Speichern – der Mitarbeiter sieht den Auftrag sofort bei sich.", 2800)
        await click(page.locator('[data-testid="form-save"]'), 1700)

        # ---------- Schritt 5: Foto ----------
        await chapter("Schritt 5: Foto vor Ort")
        await sub("Vor Ort dokumentierst du mit der Kamera: den Reiter «Fotos» öffnen.", 2600)
        await click(page.get_by_role("tab", name="Fotos"), 1300)
        await move_to(page.locator('[data-testid="photo-camera"]'))
        await page.evaluate("document.getElementById('f365-cur').classList.add('click')")
        await page.locator('[data-testid="photo-gallery"] input[type=file]').first.set_input_files(PHOTO)
        await page.wait_for_timeout(300)
        await page.evaluate("document.getElementById('f365-cur').classList.remove('click')")
        await sub("Das Foto hängt direkt am Auftrag – lückenloser Nachweis der Arbeit.", 3000)

        # ---------- Schritt 6: Arbeitszeit ----------
        await chapter("Schritt 6: Arbeitszeit")
        await sub("Arbeitszeit erfassen: den Reiter «Arbeitszeit» öffnen.", 2400)
        await click(page.get_by_role("tab", name="Arbeitszeit"), 1300)
        if await page.locator('[data-testid="work-start"]').count():
            await sub("Datum, Von–Bis und Pause eintragen – die Stunden rechnet Facility365 selbst.", 3000)
            await page.locator('[data-testid="work-date"]').fill("2026-09-15")
            for tid, val in (("work-start", "08:30"), ("work-end", "10:15"), ("work-break", "15")):
                await click(page.locator(f'[data-testid="{tid}"]'), 300)
                await page.locator(f'[data-testid="{tid}"]').fill(val)
            await page.wait_for_timeout(1000)
            await sub("Speichern – die Zeit ist beim Auftrag verbucht.", 2200)
            await click(page.locator('[data-testid="work-save"]'), 1900)

        # ---------- Schritt 7: Rapport ----------
        await chapter("Schritt 7: Rapport")
        await sub("Rapport erstellen – Auftrag, Zeit und Fotos werden automatisch übernommen.", 3000)
        await click(page.locator('[data-testid="order-create-report"]').first, 2800)
        await sub("Der Rapport kann unterschrieben, als PDF gespeichert oder verrechnet werden.", 3600)

        # ---------- Schritt 8: Erledigt ----------
        await chapter("Schritt 8: Erledigt")
        await sub("Zurück zum Auftrag – und «Erledigt» antippen.", 2600)
        await page.go_back(wait_until="networkidle")
        await ensure()
        await page.wait_for_timeout(1200)
        done = page.locator('[data-testid="mark-done"]').first
        if await done.count():
            await click(done, 2300)
        await sub("Fertig. Der Auftrag ist abgeschlossen und dokumentiert.", 2200)

        # ---------- Schritt 9: Historie ----------
        await chapter("Historie")
        await sub("Die Historie zeigt lückenlos, wer wann was gemacht hat – wichtig für Nachweise.", 3400)
        await click(page.get_by_role("tab", name="Historie"), 3400)

        # ---------- Weitere Module ----------
        await chapter("Wartung")
        await goto("/maintenances", 700)
        await sub("Wartungen: wiederkehrende Arbeiten mit Intervall und Checkliste – fällige erledigen mit einem Tipp.", 4200)
        await chapter("Kontrolle")
        await goto("/inspections", 700)
        await sub("Kontrollen: Rundgänge und Prüfungen mit Checklisten – alles nachweisbar dokumentiert.", 3600)
        await chapter("Reinigung")
        await goto("/cleaning/tasks", 700)
        await sub("Reinigung: Aufgaben pro Raum, Tour und Mitarbeiter – abhaken genügt.", 3600)
        await chapter("Anlage")
        await goto("/assets", 700)
        await sub("Anlagen: Heizung, Lüftung, Lift – jede Anlage mit Standort, Wartung und Historie.", 3600)
        alink = page.locator('a[href^="/assets/"]').first
        if await alink.count():
            await click(alink, 1900)
            await chapter("QR-Code")
            qr = page.get_by_role("tab", name="QR-Code")
            if await qr.count():
                await sub("QR-Code an der Anlage scannen – und vor Ort steht sofort alles zur Verfügung.", 3400)
                await click(qr, 3300)

            # ---------- Heizung / Anlagenkontrolle ----------
            await chapter("Heizung")
            dost = page.get_by_role("tab", name="Dossier")
            if await dost.count():
                await click(dost, 1400)
            ctl = page.locator('a[href*="/inspections?new=1"]').first
            if await ctl.count():
                await sub("Direkt bei der Anlage «Kontrolle durchführen» wählen.", 2800)
                await click(ctl, 2600)
                await sub("Die Kontrolle ist gleich mit der Anlage verknüpft – Liegenschaft, Gebäude und Raum sind ausgefüllt.", 4000)
                await sub("Die Checkliste passt zur Anlage: Asche leeren, Brenner reinigen, Brennstoff nachbestellen.", 4000)
                more2 = page.get_by_role("button", name="Mehr anzeigen")
                if await more2.count():
                    await click(more2, 1100)
                kind = page.locator("#field-assetKind")
                if await kind.count():
                    await sub("Die Anlagenart ist voreingestellt – und kann geändert werden, z. B. auf Wärmepumpe.", 3400)
                    await click(kind, 1300)
                    opt = page.get_by_role("option", name="Heizung – Wärmepumpe")
                    if await opt.count():
                        await click(opt, 2000)
                    await sub("Die Checkliste wechselt sofort – jetzt Lamellen, Kältemittel und Abtauung prüfen.", 3800)
                cancel = page.locator('[data-testid="form-cancel"]')
                if await cancel.count():
                    await click(cancel, 1500)

        # ---------- Mieter-Meldung ----------
        await chapter("Mieter-Meldung")
        await goto("/properties", 800)
        plink = page.locator('a[href^="/properties/"]').first
        if await plink.count():
            await click(plink, 1800)
            mtab = page.get_by_role("tab", name="Mieter-Meldung")
            if await mtab.count():
                await sub("Bewohner melden Schäden selbst: den QR-Code ausdrucken und an der Liegenschaft aufhängen.", 3600)
                await click(mtab, 3000)
                await sub("Ein Scan genügt – ohne Login öffnet sich das Meldeformular.", 3000)

                async def melden_api(route):
                    if route.request.method == "GET":
                        await route.fulfill(status=200, content_type="application/json",
                            body=json.dumps({"name": "Musterliegenschaft", "buildings": [{"id": "b1", "name": "Wohnhaus"}]}))
                    else:
                        await route.fulfill(status=200, content_type="application/json", body='{"ok":true}')

                await page.route("**/api/damage-report*", melden_api)
                await page.goto(f"{BASE}/melden?p=demo", wait_until="networkidle")
                await ensure()
                await page.wait_for_timeout(1600)
                await sub("So sieht das Formular für den Mieter aus – Titel und Beschreibung eintragen.", 3400)
                ti = page.get_by_label("Was ist defekt?")
                if not await ti.count():
                    ti = page.locator("input").first
                await type_into(ti, "Lüftungsgitter Bad defekt")
                ta = page.get_by_label("Beschreibung")
                if not await ta.count():
                    ta = page.locator("textarea").first
                await type_into(ta, "Das Gitter hängt schief und zieht kaum Luft.")
                await sub("Optional ein Foto dazu – dann absenden.", 2400)
                send = page.get_by_role("button", name="Meldung senden")
                if await send.count():
                    await click(send, 2400)
                await sub("Fertig – die Meldung landet direkt als neuer Schaden bei dir im Modul Schäden.", 3600)
                await page.unroute("**/api/damage-report*")

        # ---------- Alle Module ----------
        TOUR = [
            ("Kalender", "/calendar", "Kalender: alle Termine, Fristen und wiederkehrende Arbeiten im Blick."),
            ("Kunden", "/customers", "Kunden: Auftraggeber mit Kontakten, Offerten und Verträgen."),
            ("Liegenschaften", "/properties", "Liegenschaften: der Ausgangspunkt – Gebäude, Räume, Anlagen und Mieter-QR hängen daran."),
            ("Gebäude", "/buildings", "Gebäude: Stockwerke, Räume und technische Anlagen je Haus."),
            ("Arbeitszeit", "/work-time", "Arbeitszeit: alle erfassten Stunden je Mitarbeiter und Auftrag."),
            ("Aussenanlagen", "/outdoor-areas", "Aussenanlagen: Areale und Grünflächen mit Zuständigkeit."),
            ("Lieferanten", "/suppliers", "Lieferanten: Handwerker und Firmen – einmal erfasst, überall verknüpft."),
            ("Outlook-Mails", "/microsoft", "Outlook-Mails: E-Mails lesen und direkt zu Aufträgen verknüpfen."),
            ("Rapporte", "/reports", "Rapporte: alle Arbeitsrapporte – unterschrieben und verrechnungsbereit."),
            ("Rechnungen", "/invoices", "Rechnungen: aus Auftrag und Rapport – mit QR-Einzahlungsschein."),
            ("Winterdienst", "/winterdienst", "Winterdienst: Räumen und Streuen nachweisbar protokollieren – wichtig bei Unfällen."),
            ("Schädlinge", "/pests", "Schädlinge: Meldung, Massnahmen und Kontrollen dokumentiert."),
            ("Berichte", "/analytics", "Berichte: Kosten, Stunden und offene Arbeiten auf einen Blick."),
            ("Papierkorb", "/trash", "Papierkorb: versehentlich Gelöschtes wiederherstellen."),
            ("Einstellungen", "/settings", "Einstellungen: Module aktivieren, Benutzer und Firma verwalten."),
            ("Hilfe", "/help", "Hilfe: dieses Video und weitere Anleitungen – jederzeit griffbereit."),
        ]
        for name, path, text in TOUR:
            await chapter(name)
            await goto(path, 900)
            await sub(text, 3400)

        # ---------- Outro ----------
        await chapter("")
        await card("So einfach ist Facility365.", "Meldung → Auftrag → Arbeit → Rapport → fertig.", "facility365.vercel.app", 4600)

        await ctx.close()
        await browser.close()
        with open("/home/ubuntu/deploy/demo_marks_long.json", "w") as f:
            json.dump(marks, f, ensure_ascii=False)
        print("done", glob.glob(f"{RAW}/*.webm"))


asyncio.run(main())
