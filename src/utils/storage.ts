import { Transaction } from '../types';
import { getMonthKey, formatMonthKey } from './dateUtils';

const STORAGE_PREFIX = 'finance-dashboard-txns-';

interface StoredTransaction {
  id: string;
  date: string; // ISO string
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  source: 'credit' | 'bank';
  originalCategory?: string;
  merchant?: string;
  cardNumber?: string;
}

function txDedupeKey(tx: { source: string; date: Date | string; description: string; amount: number }): string {
  const dateISO = tx.date instanceof Date ? tx.date.toISOString() : tx.date;
  return `${tx.source}-${dateISO}-${tx.description}-${tx.amount}`;
}

function toStored(tx: Transaction): StoredTransaction {
  return {
    ...tx,
    date: tx.date instanceof Date ? tx.date.toISOString() : tx.date,
  };
}

function fromStored(s: StoredTransaction): Transaction {
  return {
    ...s,
    date: new Date(s.date),
  };
}

export function saveTransactions(transactions: Transaction[]): void {
  // Group by month
  const groups = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const key = getMonthKey(tx.date);
    const arr = groups.get(key) || [];
    arr.push(tx);
    groups.set(key, arr);
  }

  for (const [monthKey, txns] of groups) {
    const stored = txns.map(toStored);
    localStorage.setItem(STORAGE_PREFIX + monthKey, JSON.stringify(stored));
  }

  // Remove month keys that no longer have transactions
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      const monthKey = key.slice(STORAGE_PREFIX.length);
      if (!groups.has(monthKey)) {
        localStorage.removeItem(key);
      }
    }
  }
}

export function loadAllTransactions(): Transaction[] {
  const all: Transaction[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      try {
        const stored: StoredTransaction[] = JSON.parse(localStorage.getItem(key)!);
        all.push(...stored.map(fromStored));
      } catch {
        // skip corrupted entries
      }
    }
  }
  return all;
}

export interface SavedMonth {
  key: string;
  label: string;
  count: number;
}

export function getSavedMonths(): SavedMonth[] {
  const months: SavedMonth[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      try {
        const monthKey = key.slice(STORAGE_PREFIX.length);
        const stored: StoredTransaction[] = JSON.parse(localStorage.getItem(key)!);
        months.push({
          key: monthKey,
          label: formatMonthKey(monthKey),
          count: stored.length,
        });
      } catch {
        // skip
      }
    }
  }
  return months.sort((a, b) => b.key.localeCompare(a.key));
}

export function deleteMonth(monthKey: string): void {
  localStorage.removeItem(STORAGE_PREFIX + monthKey);
}

export function deleteAllMonths(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}

export function mergeTransactions(existing: Transaction[], incoming: Transaction[]): Transaction[] {
  const seen = new Set(existing.map(txDedupeKey));
  const merged = [...existing];
  for (const tx of incoming) {
    const key = txDedupeKey(tx);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(tx);
    }
  }
  return merged;
}
