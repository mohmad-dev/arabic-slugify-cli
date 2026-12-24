import { describe, expect, it } from 'vitest';
import { runCli, slugifyArabic } from '../src/index.js';

describe('slugifyArabic', () => {
  it('generates clean Arabic Unicode SEO slugs with digit and tashkeel cleanup', () => {
    expect(slugifyArabic('دَلِيلُ بِناءِ تَطْبِيقَاتِ Next.js ٢٠٢٦!')).toBe(
      'دليل-بناء-تطبيقات-nextjs-2026',
    );
  });

  it('transliterates Arabic to clean ASCII when transliterate is true', () => {
    expect(slugifyArabic('أهلاً بك في القاهرة 2026', { transliterate: true })).toBe(
      'ahla-bk-fy-alqahrh-2026',
    );
  });

  it('supports custom separator and clean maxLength truncation', () => {
    expect(slugifyArabic('مقال تقني طويل جداً', { separator: '_' })).toBe('مقال_تقني_طويل_جدا');
    expect(slugifyArabic('دليل البرمجة الحديثة', { maxLength: 12 })).toBe('دليل-البرمجة');
  });
});

describe('runCli', () => {
  it('parses flags and prints slugified output', () => {
    const out: string[] = [];
    const code = runCli(['--transliterate', '--separator', '_', 'أهلاً القاهرة'], {
      stdout: (line) => out.push(line),
      stderr: () => {},
    });

    expect(code).toBe(0);
    expect(out[0]).toBe('ahla_alqahrh');
  });

  it('returns exit code 1 with usage when input is missing', () => {
    const err: string[] = [];
    const code = runCli([], {
      stdout: () => {},
      stderr: (line) => err.push(line),
    });

    expect(code).toBe(1);
    expect(err.join('\n')).toContain('Usage:');
  });
});
