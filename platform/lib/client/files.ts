/* AIC Creator Platform: the two browser services React has no declarative form for.
   Both touch the DOM only to hand something to the browser and then let it go; nothing on screen changes. */

/** Put text on the clipboard. The async Clipboard API first; where it is missing or refused (an http preview on a
    LAN address), the old select-and-copy through an off-screen textarea. Resolves to whether it copied. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* refused: try the fallback below */
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.className = 'sr-only';
  document.body.appendChild(ta);
  ta.select();
  let done = false;
  try {
    done = document.execCommand('copy');
  } catch {
    done = false;
  }
  ta.remove();
  return done;
}

/** A real download of text as a file: a temporary object URL on a link that is clicked, then let go. */
export function downloadText(text: string, name: string, type = 'text/csv'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** R26: a cell as a spreadsheet reads it. Money and counts as raw numbers ("$5,495.16" to 5495.16, "2,410" to
    2410), dates as ISO ("Nov 3 2026" or "Nov 3, 2026" to 2026-11-03; "Nov 3" takes `year`); anything else as is. */
export function csvValue(v: string | number, year?: number): string | number {
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : '';
  const t = v.replace(/\s+/g, ' ').trim();
  const n = t.match(/^(about )?([−-])?\$?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?( \(settling\)|, of it .*)?$/);
  if (n) {
    const x = parseFloat(n[3].replace(/,/g, '') + (n[4] ?? ''));
    return n[2] ? -x : x;
  }
  const d = t.match(/^([A-Z][a-z]{2}) (\d{1,2})(?:,? (\d{4}))?$/);
  if (d && MON.includes(d[1].toLowerCase()) && (d[3] || year)) {
    const y = d[3] ? +d[3] : year!;
    return y + '-' + ('0' + (MON.indexOf(d[1].toLowerCase()) + 1)).slice(-2) + '-' + ('0' + d[2]).slice(-2);
  }
  return t;
}

/** Text a spreadsheet would read as a formula (=, +, -, @, tab or carriage return first) gets a leading apostrophe,
    so a creator named "=HYPERLINK(...)" can't run anything in the sheet an admin opens. Numbers stay numbers. */
const FORMULA_START = new Set(['=', '+', '-', '@', '\t', '\r']);

export function csvText(v: string): string {
  const safe = FORMULA_START.has(v.charAt(0)) ? "'" + v : v;
  return '"' + safe.replace(/"/g, '""') + '"';
}

/** rows of cells as CSV: numbers bare, text quoted with quotes doubled (and formula-safe), CRLF between lines. Text
    cells that hold a formatted figure or date are cleaned first (csvValue), so every export opens summable in Excel
    or Sheets. */
export function toCsv(rows: (string | number)[][], year?: number): string {
  return rows
    .map((cells, r) =>
      cells
        .map((c) => {
          const v = r === 0 ? String(c) : csvValue(c, year);
          return typeof v === 'number' ? String(v) : csvText(v);
        })
        .join(','),
    )
    .join('\r\n');
}
