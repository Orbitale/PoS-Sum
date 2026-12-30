/**
 * Spreadsheets run a cell starting with one of these characters as a formula (CSV injection):
 * a product named `=HYPERLINK(...)` could open a link, or worse, when the export is opened.
 */
const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^[-+]?\d+(\.\d+)?$/;

/** Quotes a CSV cell, and neutralises formulas with a leading `'` (numbers, even negative, are kept as they are). */
export function quoteCsv(value: string): string {
	const safe = FORMULA_START.test(value) && !PLAIN_NUMBER.test(value) ? `'${value}` : value;
	return `"${safe.replace(/"/g, '""')}"`;
}

export function centsToEurosCsv(cents: number): string {
	return (cents / 100).toFixed(2);
}

export function joinCsvRow(cells: string[]): string {
	return cells.join(';');
}

export function joinCsvLines(lines: string[]): string {
	return lines.join('\n');
}
