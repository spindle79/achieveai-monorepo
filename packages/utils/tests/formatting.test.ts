import { describe, expect, it } from 'vitest';
import { capitalize, formatCurrency, slugify, truncate } from '../src/formatting';

describe('formatting utilities', () => {
  describe('truncate', () => {
    it('should truncate strings longer than maxLength', () => {
      expect(truncate('Hello World', 8)).toBe('Hello...');
      expect(truncate('This is a long string', 10)).toBe('This is...');
    });

    it('should not truncate strings shorter than maxLength', () => {
      expect(truncate('Hi', 10)).toBe('Hi');
      expect(truncate('Hello', 10)).toBe('Hello');
    });
  });

  describe('capitalize', () => {
    it('should capitalize the first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('world')).toBe('World');
    });

    it('should not change already capitalized strings', () => {
      expect(capitalize('Hello')).toBe('Hello');
      expect(capitalize('HELLO')).toBe('HELLO');
    });

    it('should handle empty strings', () => {
      expect(capitalize('')).toBe('');
    });
  });

  describe('formatCurrency', () => {
    it('should format USD currency by default', () => {
      const result = formatCurrency(1234.56);
      expect(result).toContain('1,234.56');
      expect(result).toContain('$');
    });

    it('should handle different currencies', () => {
      const result = formatCurrency(1234.56, 'EUR', 'de-DE');
      expect(result).toContain('1.234,56');
    });

    it('should handle zero', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0.00');
    });
  });

  describe('slugify', () => {
    it('should convert strings to URL-friendly slugs', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('TypeScript is Great!')).toBe('typescript-is-great');
    });

    it('should handle special characters', () => {
      expect(slugify('Hello & World!')).toBe('hello-world');
      expect(slugify('C++ Programming')).toBe('c-programming');
    });

    it('should handle multiple spaces and dashes', () => {
      expect(slugify('  multiple   spaces  ')).toBe('multiple-spaces');
      expect(slugify('dash---test')).toBe('dash-test');
    });
  });
});
