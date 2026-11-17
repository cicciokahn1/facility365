/**
 * Druckt HTML ueber ein unsichtbares iframe – die App bleibt sichtbar,
 * kein Fenster-Wechsel und damit kein «kein Weg zurueck» auf dem Handy.
 */
export function printHtml(html: string): void {
  const frame = document.createElement('iframe');
  frame.style.position = 'fixed';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  frame.style.visibility = 'hidden';
  document.body.appendChild(frame);
  const doc = frame.contentWindow?.document;
  if (!doc) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  const win = frame.contentWindow;
  if (!win) {
    frame.remove();
    return;
  }
  /** Nach dem Drucken (oder Abbrechen) das iframe wieder entfernen. */
  const cleanup = () => frame.remove();
  win.onafterprint = cleanup;
  win.focus();
  win.print();
  /** Fallback, falls onafterprint im Browser nicht kommt. */
  window.setTimeout(cleanup, 60_000);
}
