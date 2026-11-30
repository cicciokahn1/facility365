"""Nimmt die Handy-Demo «Facility365 am Handy» auf (Playwright → WebM, Hochformat 390x844)."""
import asyncio, os, shutil, json
from playwright.async_api import async_playwright

BASE = "http://localhost:3011"
RAW = "/home/ubuntu/deploy/demo_raw_mobile"
PHOTO = "/home/ubuntu/deploy/demo_photo.jpg"
W, H = 390, 844
shutil.rmtree(RAW, ignore_errors=True)
os.makedirs(RAW, exist_ok=True)

OVERLAY_JS = """
(() => {
  try { localStorage.setItem('facility365.tour.seen', '1'); } catch (e) {}
  if (document.getElementById('f365-demo')) return;
  const root = document.createElement('div');
  root.id = 'f365-demo';
  root.innerHTML = `
  <style>
    #f365-demo * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    #f365-sub { position: fixed; left: 50%; bottom: 86px; transform: translateX(-50%); max-width: 88%; z-index: 99998;
      background: rgba(15,23,42,.9); color: #fff; font-size: 17px; line-height: 1.35; font-weight: 500; padding: 10px 16px;
      border-radius: 12px; text-align: center; opacity: 0; transition: opacity .45s ease; pointer-events: none; box-shadow: 0 8px 30px rgba(0,0,0,.25); }
    #f365-sub.on { opacity: 1; }
    #f365-cur { position: fixed; z-index: 99999; width: 26px; height: 26px; margin: -13px 0 0 -13px; border-radius: 50%;
      background: rgba(37,99,235,.35); border: 3px solid #2563eb; pointer-events: none; transition: left .7s cubic-bezier(.4,0,.2,1), top .7s cubic-bezier(.4,0,.2,1), transform .15s; left: -100px; top: -100px; }
    #f365-cur.click { transform: scale(.6); background: rgba(37,99,235,.7); }
    #f365-card { position: fixed; inset: 0; z-index: 99997; background: linear-gradient(135deg,#0f172a,#1e3a8a); color: #fff;
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; opacity: 0; transition: opacity .6s ease; pointer-events: none; padding: 24px; text-align: center; }
    #f365-card.on { opacity: 1; }
    #f365-card h1 { font-size: 34px; font-weight: 700; margin: 0; letter-spacing: -.02em; }
    #f365-card p { font-size: 18px; margin: 0; opacity: .85; }
    #f365-card .step { font-size: 15px; opacity: .7; margin-top: 24px; }
    #f365-chapter { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 99998; background: #2563eb; color: #fff;
      font-size: 14px; font-weight: 600; padding: 6px 14px; border-radius: 999px; opacity: 0; transition: opacity .4s; pointer-events: none; white-space: nowrap; }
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
            viewport={"width": W, "height": H}, device_scale_factor=2, locale="de-CH",
            is_mobile=True, has_touch=True,
            record_video_dir=RAW, record_video_size={"width": W, "height": H},
        )
        await ctx.add_init_script("try{localStorage.setItem('facility365.tour.seen','1')}catch(e){}")
        page = await ctx.new_page()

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
        await card("Facility365 am Handy", "QR scannen · melden · fotografieren", "Alles Wichtige geht direkt vom Smartphone aus", 3800)

        # ---------- Schritt 1: Dashboard ----------
        await chapter("Schritt 1: Dashboard")
        await goto("/dashboard", 1000)
        await sub("Nach dem Anmelden landest du auf dem Dashboard – dein Startpunkt jeden Tag.", 4200)
        await sub("Oben die Kennzahlen, darunter die Schnellaktionen – ein Tipp genügt.", 3600)

        # ---------- Schritt 2: Schaden melden ----------
        await chapter("Schritt 2: Schaden melden")
        await sub("Ein Schaden kommt herein – wir tippen auf «Neuer Schaden».", 2800)
        await click(page.locator('a[href*="/damages?new=1"]').first, 1800)
        await sub("Titel eintragen – kurz und klar.", 2200)
        await type_into(page.locator("#field-title"), "Wasserfleck Decke Zimmer 204")
        desc = page.locator("#field-description")
        if await desc.count():
            await sub("Beschreibung dazu – was ist passiert, wo genau.", 2400)
            await type_into(desc, "Feuchte Stelle an der Decke, tropft bei Regen.")
        await sub("Ort und Liegenschaft wählen – und speichern.", 2600)
        await click(page.locator('[data-testid="form-save"]'), 2200)
        await page.wait_for_url("**/damages/*")
        await ensure()
        await sub("Fertig – der Schaden ist sofort für das ganze Team sichtbar.", 3200)

        # ---------- Schritt 3: Auftrag ----------
        await chapter("Schritt 3: Auftrag erstellen")
        await sub("Aus dem Schaden wird mit einem Tipp ein Auftrag erstellt.", 2800)
        await click(page.locator('[data-testid="follow-up-order"]').first, 2400)
        await sub("Liegenschaft, Gebäude und Beschreibung werden automatisch übernommen.", 3400)

        # ---------- Schritt 4: Zuständig ----------
        await chapter("Schritt 4: Zuständig zuweisen")
        await sub("Den Mitarbeiter eintragen: «Bearbeiten» öffnen.", 2600)
        await click(page.locator('[data-testid="edit-entity"]').first, 1600)
        for name in ("Mehr anzeigen", "Weitere Angaben anzeigen"):
            more = page.get_by_role("button", name=name)
            if await more.count():
                await click(more, 900)
                break
        rel = page.locator('[data-testid="relation-users"]').first
        if await rel.count():
            await sub("Beim Feld «Zuständig» einen Mitarbeiter auswählen.", 2400)
            await click(rel, 900)
            opts = page.locator('[role="option"]:not([data-testid^="relation-create"])')
            if await opts.count() > 1:
                await click(opts.nth(1), 800)
            else:
                await page.keyboard.press("Escape")
        await sub("Speichern – der Mitarbeiter sieht den Auftrag sofort bei sich.", 2800)
        await click(page.locator('[data-testid="form-save"]'), 1800)

        # ---------- Schritt 5: Foto & Kamera ----------
        await chapter("Schritt 5: Foto vor Ort")
        await sub("Vor Ort dokumentierst du mit der Handy-Kamera: Reiter «Fotos» öffnen.", 3000)
        await click(page.get_by_role("tab", name="Fotos"), 1500)
        await sub("«Foto aufnehmen» öffnet am Handy direkt die Kamera – schiessen, fertig.", 3600)
        await move_to(page.locator('[data-testid="photo-camera"]'))
        await page.evaluate("document.getElementById('f365-cur').classList.add('click')")
        await page.locator('[data-testid="photo-gallery"] input[type=file]').first.set_input_files(PHOTO)
        await page.wait_for_timeout(400)
        await page.evaluate("document.getElementById('f365-cur').classList.remove('click')")
        await page.wait_for_timeout(1800)
        await sub("Das Foto hängt direkt am Auftrag – lückenloser Nachweis der Arbeit.", 3200)

        # ---------- Schritt 6: Arbeitszeit ----------
        await chapter("Schritt 6: Arbeitszeit")
        await sub("Arbeitszeit erfassen: den Reiter «Arbeitszeit» öffnen.", 2400)
        await click(page.get_by_role("tab", name="Arbeitszeit"), 1500)
        if await page.locator('[data-testid="work-start"]').count():
            await sub("Datum, Von–Bis und Pause eintragen – die Stunden rechnet Facility365 selbst.", 3200)
            await page.locator('[data-testid="work-date"]').fill("2026-09-15")
            for tid, val in (("work-start", "08:30"), ("work-end", "10:15"), ("work-break", "15")):
                await click(page.locator(f'[data-testid="{tid}"]'), 300)
                await page.locator(f'[data-testid="{tid}"]').fill(val)
            await page.wait_for_timeout(1000)
            await sub("Speichern – die Zeit ist beim Auftrag verbucht.", 2200)
            await click(page.locator('[data-testid="work-save"]'), 1900)

        # ---------- Schritt 7: Rapport ----------
        await chapter("Schritt 7: Rapport")
        await sub("Rapport erstellen – Auftrag, Zeit und Fotos werden automatisch übernommen.", 3200)
        await click(page.locator('[data-testid="order-create-report"]').first, 2800)
        await sub("Der Rapport kann unterschrieben, als PDF gespeichert oder verrechnet werden.", 3400)

        # ---------- Schritt 8: Erledigt ----------
        await chapter("Schritt 8: Erledigt")
        await sub("Zurück zum Auftrag – und «Erledigt» antippen.", 2600)
        await page.go_back(wait_until="networkidle")
        await ensure()
        await page.wait_for_timeout(1200)
        done = page.locator('[data-testid="mark-done"]').first
        if await done.count():
            await click(done, 2300)
        await sub("Fertig – der Auftrag ist abgeschlossen und dokumentiert.", 2600)

        # ---------- Schritt 9: QR-Code scannen ----------
        await chapter("Schritt 9: QR-Code scannen")
        await goto("/melde-qr", 1800)
        await sub("Jede Liegenschaft hat ihr QR-Poster – ausdrucken und im Eingang aufhängen.", 4000)
        await goto("/dashboard", 1600)
        scan = page.locator('[data-testid="header-scan"]')
        if await scan.count():
            await sub("Oben rechts: das Scan-Symbol öffnet die Kamera.", 3000)
            await move_to(scan)
            await sub("QR an Anlage, Raum oder Werkzeug vorhalten – der Eintrag öffnet sich sofort.", 4200)

        # ---------- Schritt 10: Mieter-Meldung ----------
        await chapter("Schritt 10: Mieter-Meldung")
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
        await sub("Der Bewohner hält die Handy-Kamera auf den QR-Code – ohne Login öffnet sich das Formular.", 4400)
        ti = page.get_by_label("Was ist defekt?")
        if not await ti.count():
            ti = page.locator("input").first
        await type_into(ti, "Küchenarmatur tropft")
        ta = page.get_by_label("Beschreibung")
        if not await ta.count():
            ta = page.locator("textarea").first
        await type_into(ta, "Tropft ständig, Dichtung wohl defekt.")
        send = page.get_by_role("button", name="Meldung senden")
        if await send.count():
            await click(send, 2400)
        await sub("Fertig – die Meldung landet sofort als neuer Schaden bei dir.", 3400)
        await page.unroute("**/api/damage-report*")

        # ---------- Menü ----------
        await chapter("Alles dabei")
        await goto("/help", 1400)
        await sub("Das ganze Menü ist am Handy unten erreichbar – dieselben Daten wie am Computer.", 4200)

        await chapter("")
        await card("Facility365", "Einfach am Handy erledigt.", "Hilfe → Video «Am Handy»", 3800)

        with open("/home/ubuntu/deploy/demo_marks_mobile.json", "w") as f:
            json.dump(marks, f)

        await ctx.close()
        await browser.close()

asyncio.run(main())
