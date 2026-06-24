/**
 * Calculator service - provides stateful calculation operations
 */

class Calculator {
  constructor() {
    this.result = 0;
    this.history = [];
  }

  add(n) {
    this.result += n;
    this.history.push({ operation: 'add', value: n, result: this.result });
    return this;
  }

  subtract(n) {
    this.result -= n;
    this.history.push({ operation: 'subtract', value: n, result: this.result });
    return this;
  }

  multiply(n) {
    this.result *= n;
    this.history.push({ operation: 'multiply', value: n, result: this.result });
    return this;
  }

  divide(n) {
    if (n === 0) {
      throw new Error('Cannot divide by zero');
    }
    this.result /= n;
    this.history.push({ operation: 'divide', value: n, result: this.result });
    return this;
  }

  power(n) {
    this.result = Math.pow(this.result, n);
    this.history.push({ operation: 'power', value: n, result: this.result });
    return this;
  }

  sqrt() {
    if (this.result < 0) {
      throw new Error('Cannot calculate square root of negative number');
    }
    this.result = Math.sqrt(this.result);
    this.history.push({ operation: 'sqrt', value: null, result: this.result });
    return this;
  }

  reset() {
    this.result = 0;
    this.history = [];
    return this;
  }

  getResult() {
    return this.result;
  }

  getHistory() {
    return [...this.history];
  }

  undo() {
    if (this.history.length === 0) {
      return this;
    }
    this.history.pop();
    this.result = this.history.length > 0 ? this.history[this.history.length - 1].result : 0;
    return this;
  }
}

module.exports = Calculator;
