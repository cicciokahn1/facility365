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
    .map(([rate, amount]) => `<tr><td>MwSt. ${rate}%</td><td class="r">${formatMoney(amount, currency)}</td></tr>`)
    .join('');

  const positions = quote.items
    .map(
      (i, n) =>
        `<tr><td class="num">${n + 1}</td><td class="qty">${i.quantity.toFixed(2)} ${esc(i.unit)}</td><td>${esc(i.description)}</td><td class="r">${formatMoney(i.unitPrice, currency)}</td><td class="r">${formatMoney(i.quantity * i.unitPrice, currency)}</td></tr>`,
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

  const senderLines = [
    settings.companyName,
    addressLine(settings.companyAddress),
    settings.companyPhone && `Tel.: ${settings.companyPhone}`,
    settings.companyEmail,
  ]
    .filter(Boolean)
    .join('<br>');

  const contactLine = settings.profileName
    ? `<tr><td class="lbl">${esc(t('offer.contact'))}</td><td>${esc(settings.profileName)}</td></tr>`
    : '';
  const customerNumber = customer?.number
    ? `<tr><td class="lbl">${esc(t('offer.customerNumber'))}</td><td>${esc(customer.number)}</td></tr>`
    : '';

  const bankFooter = [
    settings.paymentIban && `IBAN ${esc(settings.paymentIban)}`,
    settings.paymentBic && `BIC ${esc(settings.paymentBic)}`,
    settings.companyVat && `MWST-ID: ${esc(settings.companyVat)}`,
  ]
    .filter(Boolean)
    .join(' · ');

      printHtml(`<html><head><title>${esc(t('offer.title'))} ${esc(quote.number)}</title><style>
    @page{margin:18mm}
    body{font-family:system-ui,sans-serif;color:#111;max-width:170mm;margin:auto}
    .head{display:flex;align-items:flex-start;gap:8mm}
    .head img{max-width:45mm;max-height:16mm;object-fit:contain}
    .sender{font-size:9pt;color:#555;line-height:1.4}
    h1{font-size:19pt;margin:6mm 0 2mm}
    .meta{font-size:10pt;margin-bottom:7mm;border-collapse:collapse}
    .meta td{padding:0 6mm 1mm 0;vertical-align:top}
    .meta .lbl{color:#666;padding-right:2mm}
    .addr{font-size:10.5pt;line-height:1.5;margin:0 0 7mm}
    .salut{margin:0 0 3mm;font-size:10.5pt}
    .intro{font-size:10.5pt;color:#333;margin:0 0 5mm;line-height:1.5;white-space:pre-wrap}
    h2{font-size:13pt;margin:0 0 3mm}
    table.items{width:100%;border-collapse:collapse}
    table.items th{background:#1b7a4a;color:#fff;padding:2.5mm;font-size:9.5pt;text-align:left}
    table.items td{border-bottom:1px solid #ddd;padding:2.5mm;font-size:10pt;vertical-align:top}
    td.num{width:8mm;text-align:right;color:#555}
    td.qty{width:22mm}
    td.r{text-align:right;white-space:nowrap;width:28mm}
    .sums{margin-left:auto;width:75mm;margin-top:2mm}
    .sums td{padding:1.5mm 0;font-size:10.5pt;border:none}
    .sums td.r{text-align:right}
    .totalbox{margin-top:3mm;background:#1b7a4a;color:#fff;padding:3mm 4mm;display:flex;justify-content:space-between;font-size:11.5pt;font-weight:700}
    .totalbox small{font-weight:400;font-size:8.5pt;display:block}
    .sig{margin-top:10mm;font-size:10.5pt;line-height:1.6}
    .foot{margin-top:8mm;font-size:8.5pt;color:#777;border-top:1px solid #ccc;padding-top:3mm}
    .muted{color:#777}
    .pb{page-break-before:always}
    td.mark{width:11mm;text-align:center;font-weight:700}
    .grp td{background:#eef2f0;font-weight:700;font-size:9.5pt;text-transform:uppercase;letter-spacing:.04em}
    </style></head><body>
    <div class="head">
      <img src="${logoOf(settings.companyLogo)}" alt="" />
      <div class="sender">${senderLines}</div>
    </div>
    <h1>Offerte Nr. ${esc(quote.number)}</h1>
    <table class="meta"><tr>
      <td class="lbl">${esc(t('offer.date'))}</td><td>${esc(quote.date || '–')}</td>
      <td class="lbl">${esc(t('offer.validUntil'))}</td><td>${esc(quote.validUntil || '–')}</td>
      ${customer ? `<td class="lbl">${esc(t('offer.customer'))}</td><td>${esc(customer.name)}</td>` : ''}
    </tr><tr>
      ${customerNumber.replace('<tr>', '').replace('</tr>', '')}
      ${contactLine.replace('<tr>', '').replace('</tr>', '')}
      ${propertyLine ? `<td class="lbl">${esc(t('offer.object'))}</td><td>${propertyLine}</td>` : ''}
    </tr></table>
    <p class="addr">${customerLines}</p>
    <p class="salut">${esc(t('offer.salutation'))}</p>
    ${quote.title ? `<h2>${esc(quote.title)}</h2>` : ''}
    <p class="intro">${esc(quote.introText || t('offer.defaultIntro'))}</p>
    <table class="items"><thead><tr>
      <th>Pos.</th><th>${esc(t('offer.quantity'))}</th><th>${esc(t('offer.description'))}</th>
      <th>${esc(t('offer.unitPrice'))}</th><th>${esc(t('offer.price'))} ${esc(currency)}</th>
    </tr></thead><tbody>
      ${positions || `<tr><td colspan="5" class="muted">${esc(t('offer.noItems'))}</td></tr>`}
    </tbody></table>
    <table class="sums">
      <tr><td>${esc(t('offer.net'))}</td><td class="r">${formatMoney(net, currency)}</td></tr>
      ${vatRows}
      <tr><td colspan="2"></td></tr>
    </table>
    <div class="totalbox"><span>Rechnungsbetrag<small>${esc(t('offer.vatIncl'))}</small></span><span>${formatMoney(total, currency)}</span></div>
    <p class="sig">${esc(t('offer.closing'))}<br><br>${esc(settings.companyName)}</p>
    <div class="foot">${esc(companyLine)}${bankFooter ? `<br>${bankFooter}` : ''}<br>${esc(t('offer.printed'))} ${new Date().toLocaleDateString('de-CH')}</div>
    ${roster}
    </body></html>`);
}
