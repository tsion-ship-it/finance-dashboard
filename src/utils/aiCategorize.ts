import { Transaction } from '../types';
import { getAllCategories } from './categorize';

const API_KEY_STORAGE = 'finance-dashboard-claude-api-key';

export function getApiKey(): string {
  // Strip all whitespace and non-printable characters
  return (localStorage.getItem(API_KEY_STORAGE) || '').replace(/\s/g, '').replace(/[^\x21-\x7E]/g, '');
}

export function setApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE, key.replace(/\s/g, '').replace(/[^\x21-\x7E]/g, ''));
}

export interface AISuggestion {
  id: string;
  description: string;
  amount: number;
  oldCategory: string;
  newCategory: string;
  approved: boolean;
}

export async function aiCategorizeTransactions(
  transactions: Transaction[],
  onProgress?: (done: number, total: number) => void,
): Promise<AISuggestion[]> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('API key not set');

  const categories = getAllCategories().filter((c) => c !== 'אחר');

  // Only process transactions in "אחר" category
  const toProcess = transactions.filter((tx) => tx.type === 'expense' && tx.category === 'אחר');

  if (toProcess.length === 0) return [];

  const BATCH_SIZE = 30;
  const results: AISuggestion[] = [];

  for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
    const batch = toProcess.slice(i, i + BATCH_SIZE);

    onProgress?.(i, toProcess.length);

    const transactionList = batch
      .map((tx, idx) => `${idx + 1}. [${tx.id}] "${tx.description}" - ₪${tx.amount}`)
      .join('\n');

    const prompt = `You are a financial categorization expert for Israeli bank transactions.

Categorize each transaction into EXACTLY one of these categories:
${categories.map((c) => `- ${c}`).join('\n')}

These transactions are currently uncategorized. Try your best to assign the most fitting category.
Do NOT use "אחר" — pick the best matching category even if it's not a perfect fit.

Transactions to categorize:
${transactionList}

Category hints:
- "סופר/מזון" = supermarkets, grocery (שופרסל, רמי לוי, ויקטורי, סופר, מרקט, מכולת)
- "אוכל בחוץ" = restaurants, cafes, bakeries, fast food, delivery, catering, snacks
- "בית" = municipal taxes (ארנונה, עירייה), water (הגיחון), electricity, gas, rent
- "חינוך" = tuition (שכ"ל), schools (ביה"ס), universities, courses, kindergarten
- "ביטוחים" = insurance (הראל, הפניקס, מנורה, מגדל, ביטוח)
- "בריאות" = health funds (כללית, מכבי, מאוחדת), pharmacies, doctors, dental
- "תקשורת" = telecom, internet, mobile (HOT, סלקום, פרטנר, בזק, 019)
- "עמלות/בנק" = bank fees, card fees
- "הלוואות" = loans, mortgage (משכנתא, הלוואה)
- "תחבורה" = gas stations, parking, public transport, car
- "צדקה/תרומות" = donations, charity
- "דיגיטל" = online services (Apple, Google, Amazon, Netflix, Spotify, apps)
- "ביגוד" = clothing stores
- "בילויים" = entertainment, movies, parks, hotels, tourism, vacation
- "ספורט/כושר" = gyms, fitness, sports

Respond with ONLY a JSON array, no explanation:
[{"id": "the-id", "category": "category-name"}, ...]`;

    try {
      const response = await fetch('/api/claude/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 2048,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('API response error:', response.status, errText);
        throw new Error(`API error ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const text = data.content?.[0]?.text || '';

      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed: { id: string; category: string }[] = JSON.parse(jsonMatch[0]);
        for (const item of parsed) {
          const tx = batch.find((t) => t.id === item.id);
          if (tx && item.category && item.category !== 'אחר') {
            results.push({
              id: item.id,
              description: tx.description,
              amount: tx.amount,
              oldCategory: 'אחר',
              newCategory: item.category,
              approved: true, // default to approved
            });
          }
        }
      }
    } catch (err) {
      console.error('AI batch failed:', err);
      throw err;
    }
  }

  onProgress?.(toProcess.length, toProcess.length);
  return results;
}
