import * as XLSX from 'xlsx';
import { Transaction } from '../types';
import { excelSerialToDate } from '../utils/dateUtils';
import { categorize } from '../utils/categorize';

export function parseCreditCardFile(data: ArrayBuffer): Transaction[] {
  const workbook = XLSX.read(data, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  const transactions: Transaction[] = [];

  // Find all data sections by looking for the header row pattern:
  // ["שם כרטיס","חיוב לתאריך","תאריך","שם בית עסק","סכום קנייה","סכום חיוב בש''ח",...]
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 6) continue;

    const cell0 = String(row[0] || '');
    const cell3 = String(row[3] || '');

    // Detect header row
    if (cell0.includes('שם כרטיס') && cell3.includes('שם בית עסק')) {
      // Parse data rows following this header
      for (let j = i + 1; j < rows.length; j++) {
        const dataRow = rows[j];
        if (!dataRow || dataRow.length < 6) break;

        const cardNum = String(dataRow[0] || '').trim();
        // Stop if we hit an empty row or a new section header
        if (!cardNum || cardNum.includes('סה') || cardNum.includes('סך')) break;
        // Card number should be numeric
        if (!/^\d+$/.test(cardNum)) break;

        const transactionDate = dataRow[2];
        const merchant = String(dataRow[3] || '').trim();
        const chargeAmountNIS = dataRow[5]; // סכום חיוב בש"ח

        if (!merchant) continue;

        // Skip rows with invalid/missing dates
        if (typeof transactionDate !== 'number' || transactionDate < 40000 || transactionDate > 60000) continue;
        const date = excelSerialToDate(transactionDate);

        const amount = typeof chargeAmountNIS === 'number'
          ? Math.abs(chargeAmountNIS)
          : parseFloat(String(chargeAmountNIS || '0').replace(/[^\d.-]/g, '')) || 0;

        if (amount <= 0) continue;

        transactions.push({
          id: `cc-${i}-${j}-${Date.now()}`,
          date,
          description: merchant,
          amount,
          type: 'expense',
          category: categorize(merchant),
          source: 'credit',
          merchant,
          cardNumber: cardNum,
        });
      }
    }
  }

  console.log(`Parsed ${transactions.length} credit card transactions`);
  return transactions;
}
