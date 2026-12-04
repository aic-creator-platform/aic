'use client';

/* R16: opens the browser's print dialog, where the brand saves the report as a PDF. */
export function ReportPrintButton() {
  return (
    <button type="button" className="a-button -primary" onClick={() => window.print()}>
      Save as PDF
    </button>
  );
}
