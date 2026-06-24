const Calculator = require('../../src/services/calculator');

describe('Calculator Service', () => {
  let calc;

  beforeEach(() => {
    calc = new Calculator();
  });

  describe('constructor', () => {
    test('initializes with result 0 and empty history', () => {
      expect(calc.getResult()).toBe(0);
      expect(calc.getHistory()).toEqual([]);
    });
  });

  describe('add', () => {
    test('adds a number to the result', () => {
      calc.add(5);
      expect(calc.getResult()).toBe(5);
    });

    test('supports chaining', () => {
      calc.add(2).add(3);
      expect(calc.getResult()).toBe(5);
    });

    test('handles negative numbers', () => {
      calc.add(-3);
      expect(calc.getResult()).toBe(-3);
    });
  });

  describe('subtract', () => {
    test('subtracts a number from the result', () => {
      calc.add(10).subtract(3);
      expect(calc.getResult()).toBe(7);
    });

    test('supports chaining', () => {
      calc.subtract(2).subtract(3);
      expect(calc.getResult()).toBe(-5);
    });
  });

  describe('multiply', () => {
    test('multiplies result by a number', () => {
      calc.add(4).multiply(3);
      expect(calc.getResult()).toBe(12);
    });

    test('multiplying by zero gives zero', () => {
      calc.add(5).multiply(0);
      expect(calc.getResult()).toBe(0);
    });
  });

  describe('divide', () => {
    test('divides result by a number', () => {
      calc.add(10).divide(2);
      expect(calc.getResult()).toBe(5);
    });

    test('throws on division by zero', () => {
      calc.add(10);
      expect(() => calc.divide(0)).toThrow('Cannot divide by zero');
    });

    test('handles decimal results', () => {
      calc.add(7).divide(2);
      expect(calc.getResult()).toBe(3.5);
    });
  });

  describe('power', () => {
    test('raises result to a power', () => {
      calc.add(2).power(3);
      expect(calc.getResult()).toBe(8);
    });

    test('power of 0 gives 1', () => {
      calc.add(5).power(0);
      expect(calc.getResult()).toBe(1);
    });
  });

  describe('sqrt', () => {
    test('calculates square root', () => {
      calc.add(9).sqrt();
      expect(calc.getResult()).toBe(3);
    });

    test('throws for negative numbers', () => {
      calc.subtract(4);
      expect(() => calc.sqrt()).toThrow('Cannot calculate square root of negative number');
    });

    test('sqrt of 0 is 0', () => {
      calc.sqrt();
      expect(calc.getResult()).toBe(0);
    });
  });

  describe('reset', () => {
    test('resets result to 0 and clears history', () => {
      calc.add(5).multiply(3);
      calc.reset();
      expect(calc.getResult()).toBe(0);
      expect(calc.getHistory()).toEqual([]);
    });
  });

  describe('getHistory', () => {
    test('returns operation history', () => {
      calc.add(5).multiply(2);
      const history = calc.getHistory();
      expect(history).toHaveLength(2);
      expect(history[0]).toEqual({ operation: 'add', value: 5, result: 5 });
      expect(history[1]).toEqual({ operation: 'multiply', value: 2, result: 10 });
    });

    test('returns a copy (not a reference)', () => {
      calc.add(1);
      const history = calc.getHistory();
      history.push({ operation: 'fake', value: 0, result: 0 });
      expect(calc.getHistory()).toHaveLength(1);
    });
  });

  describe('undo', () => {
    test('undoes the last operation', () => {
      calc.add(5).multiply(2);
      calc.undo();
      expect(calc.getResult()).toBe(5);
      expect(calc.getHistory()).toHaveLength(1);
    });

    test('undo on empty history keeps result at 0', () => {
      calc.undo();
      expect(calc.getResult()).toBe(0);
    });

    test('undoing all operations resets to 0', () => {
      calc.add(5);
      calc.undo();
      expect(calc.getResult()).toBe(0);
    });
  });
});
