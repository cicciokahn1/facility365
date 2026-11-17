/**
 * Druckansicht einer Offerte: A4-Dokument mit Firmenkopf, Kundenangaben,
 * Positionstabelle und Total – auf Wunsch mit Pflichtenheft als Beilage.
 * Wird sowohl vom Offerten-Assistenten als auch aus der Offerten-Detailseite
 * geoeffnet.
 */
import { AppSettings, Asset, Building, Customer, Maintenance, Property, Quote } from '@/lib/types';
import type { TranslationKey } from '@/lib/i18n/dictionary';
import { logoOf } from '@/lib/branding/logo';
import { formatMoney } from '@/lib/utils/format';
import { dutyRosterRows, escHtml } from '@/lib/duty-roster';
import { printHtml } from '@/lib/print';

export interface OfferPrintInput {
  quote: Quote;
  customer?: Customer;
  property?: Property;
  tasks?: Maintenance[];
  buildings?: Building[];
  assets?: Asset[];
  settings: AppSettings;
  t: (key: TranslationKey) => string;
  /** Pflichtenheft als zweite Seite anhaengen. */
  includeRoster: boolean;
}

const addressLine = (a?: { street?: string; zip?: string; city?: string }) =>
  [a?.street, [a?.zip, a?.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');

export function openOfferPrint(input: OfferPrintInput): void {
  const { quote, customer, property, settings, t, includeRoster } = input;
  const w = window.open('', '_blank', 'width=820,height=1150');
  if (!w) return;
  const esc = escHtml;
  const currency = quote.currency || 'CHF';

  const net = quote.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const vatGroups = new Map<number, number>();
  quote.items.forEach((i) => {
    vatGroups.set(i.vatRate, (vatGroups.get(i.vatRate) ?? 0) + (i.quantity * i.unitPrice * i.vatRate) / 100);
  });
  const vat = [...vatGroups.values()].reduce((a, b) => a + b, 0);
  const total = net + vat;
  const vatRows = [...vatGroups.entries()]
    .map(([rate, amount]) => `<tr><td colspan="5" class="r">Mwst. ${rate}%</td><td class="r">${formatMoney(amount, currency)}</td></tr>`)
    .join('');

  const positions = quote.items
    .map(
      (i, n) =>
        `<tr><td class="num">${n + 1}</td><td>${esc(i.description)}</td><td class="r">${i.quantity.toFixed(2)}</td><td>${esc(i.unit)}</td><td class="r">${formatMoney(i.unitPrice, currency)}</td><td class="r">${formatMoney(i.quantity * i.unitPrice, currency)}</td></tr>`,
    )
    .join('');

  const customerLines = customer
    ? [`<strong>${esc(customer.name)}</strong>${customer.firstName ? ` ${esc(customer.firstName)}` : ''}`,
       addressLine(customer.address) && esc(addressLine(customer.address)),
       customer.phone && `Tel. ${esc(customer.phone)}`,
       customer.email && esc(customer.email)]
      .filter(Boolean)
      .join('<br>')
    : `<span class="muted">${esc(t('offer.noCustomer'))}</span>`;

  const propertyLine = property
    ? `<strong>${esc(property.name)}</strong>${property.address ? ` · ${esc(addressLine(property.address))}` : ''}`
    : '';

  const companyLine = [
    settings.companyName,
    settings.companyAddress && addressLine(settings.companyAddress),
    settings.companyPhone && `Tel. ${settings.companyPhone}`,
    settings.companyEmail,
  ]
    .filter(Boolean)
    .join(' – ');

  const roster =
    includeRoster && property && input.tasks?.length
      ? `<div class="pb"></div>
        <div class="head"><img src="${logoOf(settings.companyLogo)}" alt="" />
        <div><h1>${esc(t('dutyRoster.title'))}</h1>
        <p class="sub"><strong>${esc(property.name)}</strong>${property.address ? ` · ${esc(addressLine(property.address))}` : ''} · ${esc(t('offer.validFrom'))} ${esc(quote.date || '–')}</p></div></div>
        <table><thead><tr>
          <th></th><th>${esc(t('dutyRoster.task'))}</th><th>${esc(t('dutyRoster.area'))}</th>
          <th>${esc(t('dutyRoster.week'))}</th><th>${esc(t('dutyRoster.month'))}</th><th>${esc(t('dutyRoster.year'))}</th>
        </tr></thead><tbody>${dutyRosterRows(input.tasks, input.buildings ?? [], input.assets ?? [], t('dutyRoster.empty'))}</tbody></table>`
      : '';

      printHtml(`<html><head><title>${esc(t('offer.title'))} ${esc(quote.number)}</title><style>
    @page{margin:18mm}
    body{font-family:system-ui,sans-serif;color:#111;max-width:170mm;margin:auto}
    .head{display:flex;align-items:center;gap:6mm;border-bottom:3px solid #1b7a4a;padding-bottom:5mm}
    .head img{max-width:45mm;max-height:16mm;object-fit:contain}
    h1{font-size:20pt;margin:0}
    .sub{margin:2px 0 0;color:#444;font-size:10pt}
    .meta{display:flex;justify-content:space-between;margin:7mm 0 4mm;font-size:10pt}
    .party{display:flex;gap:12mm;margin:6mm 0}
    .party div{flex:1}
    .party h3{margin:0 0 2mm;font-size:9pt;text-transform:uppercase;letter-spacing:.06em;color:#666}
    .party p{margin:0;font-size:10.5pt;line-height:1.5}
    h2{font-size:13pt;margin:5mm 0 3mm}
    .intro{font-size:10.5pt;color:#333;margin:0 0 4mm;line-height:1.5;white-space:pre-wrap}
    table{width:100%;border-collapse:collapse}
    th{background:#f0f4f1;border:1px solid #ccc;padding:2.5mm;font-size:9.5pt;text-align:left}
    td{border:1px solid #ccc;padding:2.5mm;font-size:10pt;vertical-align:top}
    td.num{width:7mm;text-align:right;color:#555}
    td.r{text-align:right;white-space:nowrap}
    tr.total td{background:#eef2f0;font-weight:700}
    .muted{color:#777}
    .sig{margin-top:12mm;font-size:10.5pt}
    .foot{margin-top:8mm;font-size:9pt;color:#777;border-top:1px solid #ccc;padding-top:3mm;display:flex;justify-content:space-between}
    .pb{page-break-before:always}
    td.mark{width:11mm;text-align:center;font-weight:700}
    .grp td{background:#eef2f0;font-weight:700;font-size:9.5pt;text-transform:uppercase;letter-spacing:.04em}
    </style></head><body>
    <div class="head">
      <img src="${logoOf(settings.companyLogo)}" alt="" />
      <div><h1>${esc(t('offer.title'))} Nr. ${esc(quote.number)}</h1>
      <p class="sub">${esc(settings.companyName)}${propertyLine ? ` – ${propertyLine}` : ''}</p></div>
    </div>
    <div class="meta"><span>${esc(t('offer.date'))}: ${esc(quote.date || '–')}</span><span>${esc(t('offer.validUntil'))}: ${esc(quote.validUntil || '–')}</span></div>
    <div class="party">
      <div><h3>${esc(t('offer.customer'))}</h3><p>${customerLines}</p></div>
      <div><h3>${esc(t('offer.object'))}</h3><p>${propertyLine || `<span class="muted">${esc(t('offer.noProperty'))}</span>`}</p></div>
    </div>
    ${quote.title ? `<h2>${esc(quote.title)}</h2>` : ''}
    ${quote.introText ? `<p class="intro">${esc(quote.introText)}</p>` : ''}
    <table><thead><tr>
      <th>Pos.</th><th>${esc(t('offer.description'))}</th><th>${esc(t('offer.quantity'))}</th>
      <th>${esc(t('offer.unit'))}</th><th>${esc(t('offer.unitPrice'))}</th><th>${esc(t('offer.price'))} ${esc(currency)}</th>
    </tr></thead><tbody>
      ${positions || `<tr><td colspan="6" class="muted">${esc(t('offer.noItems'))}</td></tr>`}
      <tr><td colspan="5" class="r"><strong>${esc(t('offer.net'))}</strong></td><td class="r">${formatMoney(net, currency)}</td></tr>
      ${vatRows}
      <tr class="total"><td colspan="5" class="r">TOTAL</td><td class="r">${formatMoney(total, currency)}</td></tr>
    </tbody></table>
    <p class="sig">${esc(t('offer.closing'))}<br><br>${esc(settings.companyName)}</p>
    <div class="foot"><span>${esc(companyLine)}</span><span>${esc(t('offer.printed'))} ${new Date().toLocaleDateString('de-CH')}</span></div>
    ${roster}
    </body></html>`);
  w.document.close();
  w.focus();
  w.print();
}
