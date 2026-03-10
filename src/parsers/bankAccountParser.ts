import * as XLSX from 'xlsx';
import { Transaction } from '../types';
import { excelSerialToDate } from '../utils/dateUtils';
import { categorize } from '../utils/categorize';

export function parseBankAccountFile(data: ArrayBuffer): Transaction[] {
  const workbook = XLSX.read(data, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  const transactions: Transaction[] = [];

  // Find header row: ["תאריך","הפעולה","פרטים","אסמכתא","חובה","זכות","יתרה בש''ח",...]
  let headerIndex = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const row = rows[i];
    if (!row) continue;
    const cell0 = String(row[0] || '').trim();
    const cell1 = String(row[1] || '').trim();
    if (cell0 === 'תאריך' && cell1.includes('פעולה')) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex < 0) {
    console.warn('Bank file: could not find header row');
    return [];
  }

  // Data starts after header
  // Columns: 0=תאריך, 1=הפעולה, 2=פרטים, 3=אסמכתא, 4=חובה, 5=זכות, 6=יתרה
  for (let i = headerIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 5) continue;

    // Date is Excel serial number
    const dateVal = row[0];
    if (typeof dateVal !== 'number' || dateVal < 40000 || dateVal > 60000) continue;

    const action = String(row[1] || '').trim();   // הפעולה
    const details = String(row[2] || '').trim();   // פרטים
    const description = action;
    const fullText = details ? `${action} ${details}` : action;

    if (!action) continue;

    // Skip credit card bill payments — these are totals already broken down
    // in the credit card file, counting them would double-count expenses
    const actionUpper = action.toUpperCase();
    const isCreditCardPayment = [
      'ישראכרט', 'כרטיסי אשראי', 'דיינרס', 'אמריקן אקספרס',
      'AMERICAN EXPRESS', 'AMEX', 'מאסטרקארד', 'MASTERCARD', 'ויזה כאל', 'לאומי קארד',
    ].some((kw) => actionUpper.includes(kw.toUpperCase()));

    const debit = typeof row[4] === 'number' ? Math.abs(row[4]) : 0;   // חובה = expense
    const credit = typeof row[5] === 'number' ? Math.abs(row[5]) : 0;  // זכות = income

    const amount = debit || credit;
    if (amount === 0) continue;

    const isIncome = credit > 0 && debit === 0;

    if (isCreditCardPayment && !isIncome) continue; // skip credit card bill debits

    transactions.push({
      id: `bank-${i}-${Date.now()}`,
      date: excelSerialToDate(dateVal),
      description,
      amount,
      type: isIncome ? 'income' : 'expense',
      category: isIncome ? 'הכנסה' : categorize(fullText),
      source: 'bank',
      merchant: action,
    });
  }

  console.log(`Parsed ${transactions.length} bank transactions`);
  return transactions;
}
