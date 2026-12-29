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

  it.each([
    ['unknown flag', ['--bogus', 'hello'], 'Unknown option: --bogus'],
    ['unknown flag after text', ['hello', '--bogus'], 'Unknown option: --bogus'],
    ['missing separator', ['hello', '--separator'], '--separator requires a non-empty value'],
    ['missing short separator', ['-s'], '--separator requires a non-empty value'],
    ['empty separator', ['--separator', '', 'hello'], '--separator requires a non-empty value'],
    ['blank separator', ['--separator', ' ', 'hello'], '--separator requires a non-empty value'],
    ['separator followed by long flag', ['--separator', '--transliterate', 'hello'], '--separator requires a non-empty value'],
    ['separator followed by short flag', ['-s', '-t', 'hello'], '--separator requires a non-empty value'],
    ['separator followed by unknown flag', ['-s', '--bogus', 'hello'], '--separator requires a non-empty value'],
    ['missing max length', ['hello', '--max-length'], '--max-length requires a positive integer'],
    ['missing short max length', ['-m'], '--max-length requires a positive integer'],
    ['non-numeric length', ['--max-length', 'abc', 'hello'], '--max-length requires a positive integer'],
    ['partially numeric length', ['--max-length', '12abc', 'hello'], '--max-length requires a positive integer'],
    ['length with trailing newline', ['-m', '12\n', 'hello'], '--max-length requires a positive integer'],
    ['empty length', ['-m', '', 'hello'], '--max-length requires a positive integer'],
    ['exponent length', ['-m', '1e2', 'hello'], '--max-length requires a positive integer'],
    ['hexadecimal length', ['-m', '0x10', 'hello'], '--max-length requires a positive integer'],
    ['fractional length', ['-m', '1.5', 'hello'], '--max-length requires a positive integer'],
    ['zero length', ['-m', '0', 'hello'], '--max-length requires a positive integer'],
    ['negative length', ['-m', '-1', 'hello'], '--max-length requires a positive integer'],
    ['unsafe length', ['-m', '9007199254740992', 'hello'], '--max-length requires a positive integer'],
    ['length followed by flag', ['-m', '--help', 'hello'], '--max-length requires a positive integer'],
  ] as const)('rejects %s without a slug', (_label, args, expected) => {
    const out: string[] = [];
    const err: string[] = [];
    const code = runCli(args, {
      stdout: (line) => out.push(line),
      stderr: (line) => err.push(line),
    });

    expect(code).not.toBe(0);
    expect(out).toEqual([]);
    expect(err.join('\n')).toContain(expected);
    expect(err.join('\n')).toContain('Usage:');
  });

  it.each([
    [['-t', '-s', '_', '-m', '4', 'أهلاً القاهرة'], 'ahla'],
    [['--separator', '-', 'hello', '-', 'world'], 'hello-world'],
    [['--max-length', '0005', 'hello world'], 'hello'],
    [['hello-world'], 'hello-world'],
    [['hello', '-world'], 'hello-world'],
  ] as const)('preserves valid options and text: %j', (args, expected) => {
    const out: string[] = [];
    const err: string[] = [];
    expect(runCli(args, {
      stdout: (line) => out.push(line),
      stderr: (line) => err.push(line),
    })).toBe(0);
    expect(out).toEqual([expected]);
    expect(err).toEqual([]);
  });

  it.each(['--help', '-h'])('prints usage successfully for %s', (flag) => {
    const out: string[] = [];
    const err: string[] = [];
    expect(runCli([flag], {
      stdout: (line) => out.push(line),
      stderr: (line) => err.push(line),
    })).toBe(0);
    expect(out.join('\n')).toContain('Usage:');
    expect(err).toEqual([]);
  });
});
