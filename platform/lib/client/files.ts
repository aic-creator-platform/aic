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

/** rows of cells as CSV: every cell quoted, quotes doubled, CRLF between lines */
export function toCsv(rows: (string | number)[][]): string {
  return rows.map((cells) => cells.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
}
