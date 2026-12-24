export interface SlugifyArabicOptions {
  separator?: string;
  transliterate?: boolean;
  maxLength?: number;
}

const TASHKEEL_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670]/g;
const TATWEEL_REGEX = /\u0640/g;

const DIGIT_MAP: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};

const TRANSLITERATION_MAP: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'a', آ: 'a', ٱ: 'a',
  ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h',
  خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z',
  س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't',
  ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q',
  ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h',
  ة: 'h', و: 'w', ؤ: 'w', ي: 'y', ى: 'y',
  ئ: 'y', ء: 'a',
};

export function slugifyArabic(input: string, options: SlugifyArabicOptions = {}): string {
  const { separator = '-', transliterate = false, maxLength } = options;

  let processed = input
    .replace(TASHKEEL_REGEX, '')
    .replace(TATWEEL_REGEX, '')
    .replace(/[٠-٩۰-۹]/g, (d) => DIGIT_MAP[d] ?? d)
    .toLowerCase();

  if (transliterate) {
    processed = Array.from(processed)
      .map((char) => TRANSLITERATION_MAP[char] ?? char)
      .join('')
      .replace(/[^a-z0-9\s-]/g, '');
  } else {
    processed = processed.replace(/[^\p{Script=Arabic}a-z0-9\s-]/gu, '');
  }

  const escaped = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let slug = processed
    .trim()
    .replace(/[\s_-]+/g, separator)
    .replace(new RegExp(`^${escaped}+|${escaped}+$`, 'g'), '');

  if (maxLength !== undefined && maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength).replace(new RegExp(`${escaped}+$`, 'g'), '');
  }

  return slug;
}
