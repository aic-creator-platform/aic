/* Exports open safely in a spreadsheet: text that looks like a formula is neutralised, numbers stay numbers. */
import { describe, expect, it } from 'vitest';
import { toCsv } from '@/lib/client/files';

describe('toCsv', () => {
  it('neutralises formula-looking text', () => {
    const csv = toCsv([
      ['Name', 'Note'],
      ['=HYPERLINK("http://evil.example","x")', '+1'],
      ['@SUM(A1)', '\tTab'],
    ]);
    const lines = csv.split('\r\n');
    expect(lines[1]).toBe('"\'=HYPERLINK(""http://evil.example"",""x"")","\'+1"');
    // leading whitespace is trimmed before the check, so a tab never starts a cell
    expect(lines[2]).toBe('"\'@SUM(A1)","Tab"');
  });
  it('keeps figures as numbers and plain text as text', () => {
    const csv = toCsv([
      ['Creator', 'Sales'],
      ['Imani Brooks', '$1,284.50'],
      ['Ana', '-$12.00'],
    ]);
    expect(csv.split('\r\n')[1]).toBe('"Imani Brooks",1284.5');
    expect(csv.split('\r\n')[2]).toBe('"Ana",-12');
  });
});
