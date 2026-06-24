const {
  add,
  subtract,
  multiply,
  divide,
  power,
  factorial,
  fibonacci,
  isPrime,
  gcd,
  lcm,
} = require('../../src/utils/math');

describe('Math Utils', () => {
  describe('Basic Operations', () => {
    test('add returns sum of two numbers', () => {
      expect(add(2, 3)).toBe(5);
      expect(add(-1, 1)).toBe(0);
      expect(add(0, 0)).toBe(0);
    });

    test('subtract returns difference of two numbers', () => {
      expect(subtract(5, 3)).toBe(2);
      expect(subtract(0, 5)).toBe(-5);
    });

    test('multiply returns product of two numbers', () => {
      expect(multiply(3, 4)).toBe(12);
      expect(multiply(-2, 3)).toBe(-6);
      expect(multiply(0, 100)).toBe(0);
    });

    test('divide returns quotient of two numbers', () => {
      expect(divide(10, 2)).toBe(5);
      expect(divide(7, 2)).toBe(3.5);
    });

    test('divide throws on division by zero', () => {
      expect(() => divide(5, 0)).toThrow('Division by zero');
    });
  });

  describe('power', () => {
    test('raises base to exponent', () => {
      expect(power(2, 3)).toBe(8);
      expect(power(5, 0)).toBe(1);
      expect(power(3, 2)).toBe(9);
    });
  });

  describe('factorial', () => {
    test('calculates factorial', () => {
      expect(factorial(0)).toBe(1);
      expect(factorial(1)).toBe(1);
      expect(factorial(5)).toBe(120);
      expect(factorial(10)).toBe(3628800);
    });

    test('throws for negative numbers', () => {
      expect(() => factorial(-1)).toThrow('not defined for negative numbers');
    });
  });

  describe('fibonacci', () => {
    test('returns correct fibonacci numbers', () => {
      expect(fibonacci(0)).toBe(0);
      expect(fibonacci(1)).toBe(1);
      expect(fibonacci(2)).toBe(1);
      expect(fibonacci(6)).toBe(8);
      expect(fibonacci(10)).toBe(55);
    });

    test('throws for negative numbers', () => {
      expect(() => fibonacci(-1)).toThrow('not defined for negative numbers');
    });
  });

  describe('isPrime', () => {
    test('identifies prime numbers', () => {
      expect(isPrime(2)).toBe(true);
      expect(isPrime(3)).toBe(true);
      expect(isPrime(7)).toBe(true);
      expect(isPrime(13)).toBe(true);
    });

    test('identifies non-prime numbers', () => {
      expect(isPrime(0)).toBe(false);
      expect(isPrime(1)).toBe(false);
      expect(isPrime(4)).toBe(false);
      expect(isPrime(9)).toBe(false);
      expect(isPrime(15)).toBe(false);
    });

    test('identifies even numbers > 2 as not prime', () => {
      expect(isPrime(6)).toBe(false);
      expect(isPrime(100)).toBe(false);
    });
  });

  describe('gcd', () => {
    test('returns greatest common divisor', () => {
      expect(gcd(12, 8)).toBe(4);
      expect(gcd(17, 5)).toBe(1);
      expect(gcd(100, 25)).toBe(25);
    });

    test('handles negative numbers', () => {
      expect(gcd(-12, 8)).toBe(4);
      expect(gcd(12, -8)).toBe(4);
    });
  });

  describe('lcm', () => {
    test('returns least common multiple', () => {
      expect(lcm(4, 6)).toBe(12);
      expect(lcm(3, 5)).toBe(15);
      expect(lcm(12, 18)).toBe(36);
    });
  });
});
