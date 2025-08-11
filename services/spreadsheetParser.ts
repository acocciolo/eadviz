import { GSheetRow } from '../types';

export async function fetchAndParseSpreadsheet(csvUrl: string): Promise<GSheetRow[]> {
  if (!csvUrl.trim()) {
    return [];
  }
  try {
    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch spreadsheet: ${response.statusText} (URL: ${csvUrl})`);
    }
    const csvText = await response.text();
    // More robustly handle Windows line endings (\r\n) and Unix (\n)
    const rows = csvText.split(/\r?\n/).map(row => row.trim()).filter(row => row.length > 0);
    
    let dataRows = rows;
    if (rows.length > 0) {
      // Simple header detection: if the first cell of the first row doesn't look like a URL.
      const firstCell = rows[0].split(',')[0].trim().toLowerCase();
      if (!firstCell.startsWith('http://') && !firstCell.startsWith('https://')) {
        dataRows = rows.slice(1);
      }
    }

    return dataRows.map(row => {
      // Basic CSV parsing: take the first column. Assumes URLs don't contain unescaped commas.
      const firstCommaIndex = row.indexOf(',');
      const urlCandidate = (firstCommaIndex !== -1 ? row.substring(0, firstCommaIndex) : row).trim();
      return { eadUrl: urlCandidate };
    }).filter(item => item.eadUrl.startsWith('http')); // Ensure it's a URL
  } catch (error) {
    console.error("Error fetching or parsing spreadsheet:", error);
    throw error;
  }
}
