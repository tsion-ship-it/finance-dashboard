const CATEGORY_KEYWORDS: Record<string, string[]> = {
  'סופר/מזון': [
    'שופרסל', 'רמי לוי', 'סופר דיל', 'ויקטורי', 'CARREFOUR', 'סל המושבה',
    'מינימרקט', 'דיל בשפע', 'זמורה', 'יוחננוף', 'חצי חינם', 'אושר עד',
    'מחסני השוק', 'טיב טעם', 'פרש מרקט', 'AM:PM', 'סופר', 'מכולת',
  ],
  'אוכל בחוץ': [
    'מסעדה', 'מסעדת', 'שווארמה', 'פיצה', 'קפה', 'MILK', 'ארומה', 'גראנד קפה',
    'מאפיית', 'פלאפל', 'בינדאז', 'מזנון', 'ממתקים', 'בורגר', 'סושי',
    'CAFE', 'RESTAURANT', 'FOOD', 'בית קפה', 'גלידה', 'WOLT', 'TENBIS',
  ],
  'ביגוד': [
    'זארה', 'ZARA', 'פוקס', 'ליאור עדיקה', 'דלתא', 'H&M', 'SHEIN',
    'PULL&BEAR', 'MANGO', 'אמריקן איגל', 'קסטרו', 'תמנון', 'גולף',
  ],
  'תקשורת': [
    'HOT', '019', 'סלקום', 'פרטנר', 'בזק', 'PARTNER', 'CELLCOM',
    'גולן טלקום', 'WE4G', 'INTERNET',
  ],
  'ביטוחים': [
    'הראל', 'הפניקס', 'מנורה', 'ישיר ביטוח', 'ביטוח', 'כלל ביטוח',
    'מגדל', 'AIG',
  ],
  'בריאות': [
    'כללית', 'מכבי', 'מאוחדת', 'סופר פארם', 'בית מרקחת', 'הדסה',
    'רופא', 'מרפאה', 'SUPER-PHARM', 'בי קיור',
  ],
  'חינוך': [
    'חשבונות סטודנטים', 'האוניברסיטה', 'אוניברסיטה', 'מכללה', 'קורס', 'לימודים',
    'גן ילדים', 'בית ספר', 'UDEMY', 'שכ"ל', "שכ\"ל", 'ביה"ס', "ביה\"ס",
  ],
  'בית': [
    'ארנונה', 'עיריית', 'עירית', 'הגיחון', 'חשמל', 'אמישראגז', 'גז',
    'ועד בית', 'שכר דירה', 'מים', 'חברת חשמל',
  ],
  'תחבורה': [
    'פנגו', 'מוביט', 'רכבת', 'אגד', 'דלק', 'סונול', 'פז', 'דור אלון',
    'PANGO', 'חניה', 'רב קו',
  ],
  'צדקה/תרומות': [
    'פעמונים', 'צדקה', 'GIVEBACK', 'קרן עשור', 'קרן חזן', 'YESHOUA',
    'נצח ישראל', 'תרומה', 'עמותת',
  ],
  'דיגיטל': [
    'APPLE.COM', 'ALIEXPRESS', 'אפליקציה', 'GOOGLE', 'AMAZON', 'NETFLIX',
    'SPOTIFY', 'MICROSOFT', 'PAYPAL', 'STEAM',
  ],
  'בילויים': [
    'יס פלאנט', 'בריכת', 'קולנוע', 'סינמה', 'הצגה',
    'פארק', 'לונה פארק', 'מוזיאון',
  ],
  'ספורט/כושר': [
    'FREE-FIT', 'פרופיט', 'הולמס פלייס', 'חדר כושר', 'GYM',
  ],
  'עמלות/בנק': [
    'דמי כרטיס', 'עמלות', 'ע.מפעולות', 'מסלול בסיסי', 'עמלה',
    'דמי ניהול',
  ],
  'הלוואות': [
    'הלואה קרן', "הלו' רבית", 'הלו"ק', 'הו"ק', 'משכנתא', 'למשכנתאו', 'הלוואה', 'החזר הלוואה',
  ],
};

export const CATEGORY_COLORS: Record<string, string> = {
  'סופר/מזון': '#22c55e',
  'אוכל בחוץ': '#f97316',
  'ביגוד': '#ec4899',
  'תקשורת': '#6366f1',
  'ביטוחים': '#14b8a6',
  'בריאות': '#ef4444',
  'חינוך': '#8b5cf6',
  'בית': '#f59e0b',
  'תחבורה': '#06b6d4',
  'צדקה/תרומות': '#84cc16',
  'דיגיטל': '#a855f7',
  'בילויים': '#e879f9',
  'ספורט/כושר': '#10b981',
  'עמלות/בנק': '#64748b',
  'הלוואות': '#dc2626',
  'הכנסה': '#22c55e',
  'אחר': '#94a3b8',
};

const LEARNED_KEY = 'finance-dashboard-learned-categories';

export function getLearnedRules(): Record<string, string> {
  try {
    const stored = localStorage.getItem(LEARNED_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveLearnedRule(merchant: string, category: string): void {
  const rules = getLearnedRules();
  rules[merchant.toUpperCase().trim()] = category;
  localStorage.setItem(LEARNED_KEY, JSON.stringify(rules));
}

export function removeLearnedRule(merchant: string): void {
  const rules = getLearnedRules();
  delete rules[merchant.toUpperCase().trim()];
  localStorage.setItem(LEARNED_KEY, JSON.stringify(rules));
}

export function getLearnedRulesCount(): number {
  return Object.keys(getLearnedRules()).length;
}

export function categorize(description: string): string {
  if (!description) return 'אחר';

  // Normalize
  const normalized = description
    .replace(/[*"'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const upper = normalized.toUpperCase();

  // Check learned rules first (user overrides take priority)
  const learned = getLearnedRules();
  for (const [keyword, category] of Object.entries(learned)) {
    if (upper.includes(keyword)) {
      return category;
    }
  }

  // Then check built-in keywords
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (upper.includes(keyword.toUpperCase())) {
        return category;
      }
    }
  }

  return 'אחר';
}

export function getAllCategories(): string[] {
  return [...Object.keys(CATEGORY_KEYWORDS), 'אחר'];
}
