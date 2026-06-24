const {
  capitalize,
  camelCase,
  snakeCase,
  kebabCase,
  truncate,
  isPalindrome,
  countWords,
  reverseWords,
  slugify,
  maskEmail,
} = require('../../src/utils/string');

describe('String Utils', () => {
  describe('capitalize', () => {
    test('uppercases first character', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('world')).toBe('World');
    });

    test('returns empty string for empty input', () => {
      expect(capitalize('')).toBe('');
    });

    test('returns empty string for non-string input', () => {
      expect(capitalize(123)).toBe('');
      expect(capitalize(null)).toBe('');
    });
  });

  describe('camelCase', () => {
    test('converts strings to camelCase', () => {
      expect(camelCase('hello world')).toBe('helloWorld');
      expect(camelCase('foo-bar-baz')).toBe('fooBarBaz');
      expect(camelCase('PascalCase')).toBe('pascalCase');
    });
  });

  describe('snakeCase', () => {
    test('converts strings to snake_case', () => {
      expect(snakeCase('helloWorld')).toBe('hello_world');
      expect(snakeCase('foo-bar')).toBe('foo_bar');
      expect(snakeCase('FooBar')).toBe('foo_bar');
    });
  });

  describe('kebabCase', () => {
    test('converts strings to kebab-case', () => {
      expect(kebabCase('helloWorld')).toBe('hello-world');
      expect(kebabCase('foo_bar')).toBe('foo-bar');
      expect(kebabCase('FooBar')).toBe('foo-bar');
    });
  });

  describe('truncate', () => {
    test('shortens string with suffix', () => {
      expect(truncate('hello world', 8)).toBe('hello...');
    });

    test('returns original if within length', () => {
      expect(truncate('hi', 10)).toBe('hi');
    });

    test('supports custom suffix', () => {
      expect(truncate('hello world', 8, '~')).toBe('hello w~');
    });

    test('returns empty string for non-string input', () => {
      expect(truncate(123, 5)).toBe('');
    });
  });

  describe('isPalindrome', () => {
    test('detects palindromes', () => {
      expect(isPalindrome('racecar')).toBe(true);
      expect(isPalindrome('A man a plan a canal Panama')).toBe(true);
      expect(isPalindrome('madam')).toBe(true);
    });

    test('detects non-palindromes', () => {
      expect(isPalindrome('hello')).toBe(false);
      expect(isPalindrome('world')).toBe(false);
    });
  });

  describe('countWords', () => {
    test('counts words in a string', () => {
      expect(countWords('hello world')).toBe(2);
      expect(countWords('one two three four')).toBe(4);
    });

    test('returns 0 for empty/whitespace strings', () => {
      expect(countWords('')).toBe(0);
      expect(countWords('   ')).toBe(0);
    });

    test('returns 0 for non-string input', () => {
      expect(countWords(123)).toBe(0);
      expect(countWords(null)).toBe(0);
    });
  });

  describe('reverseWords', () => {
    test('reverses words in a string', () => {
      expect(reverseWords('hello world')).toBe('world hello');
      expect(reverseWords('one two three')).toBe('three two one');
    });

    test('returns empty string for non-string input', () => {
      expect(reverseWords(123)).toBe('');
    });
  });

  describe('slugify', () => {
    test('converts string to URL slug', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('This is a test!')).toBe('this-is-a-test');
      expect(slugify('  leading and trailing  ')).toBe('leading-and-trailing');
    });

    test('handles special characters', () => {
      expect(slugify('foo & bar')).toBe('foo-bar');
      expect(slugify('hello---world')).toBe('hello-world');
    });
  });

  describe('maskEmail', () => {
    test('masks email local part', () => {
      expect(maskEmail('john@example.com')).toBe('j**n@example.com');
      expect(maskEmail('alice@domain.org')).toBe('a***e@domain.org');
    });

    test('returns original string if no @ symbol', () => {
      expect(maskEmail('not-an-email')).toBe('not-an-email');
    });
  });
});
