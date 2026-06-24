/**
 * Custom EventEmitter service
 */

class EventEmitter {
  constructor() {
    this.listeners = {};
    this.maxListeners = 10;
  }

  on(event, callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }

    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }

    if (this.listeners[event].length >= this.maxListeners) {
      console.warn(`MaxListenersExceededWarning: ${event} has more than ${this.maxListeners} listeners`);
    }

    this.listeners[event].push({ callback, once: false });
    return this;
  }

  once(event, callback) {
    if (typeof callback !== 'function') {
      throw new Error('Callback must be a function');
    }

    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }

    this.listeners[event].push({ callback, once: true });
    return this;
  }

  emit(event, ...args) {
    if (!this.listeners[event]) {
      return false;
    }

    const listeners = [...this.listeners[event]];
    let called = false;

    for (const listener of listeners) {
      listener.callback(...args);
      called = true;

      if (listener.once) {
        this.off(event, listener.callback);
      }
    }

    return called;
  }

  off(event, callback) {
    if (!this.listeners[event]) return this;

    this.listeners[event] = this.listeners[event].filter(
      (listener) => listener.callback !== callback
    );

    if (this.listeners[event].length === 0) {
      delete this.listeners[event];
    }

    return this;
  }

  removeAllListeners(event) {
    if (event) {
      delete this.listeners[event];
    } else {
      this.listeners = {};
    }
    return this;
  }

  listenerCount(event) {
    return this.listeners[event] ? this.listeners[event].length : 0;
  }

  eventNames() {
    return Object.keys(this.listeners);
  }

  setMaxListeners(n) {
    if (typeof n !== 'number' || n < 0) {
      throw new Error('MaxListeners must be a non-negative number');
    }
    this.maxListeners = n;
    return this;
  }

  getMaxListeners() {
    return this.maxListeners;
  }
}

module.exports = EventEmitter;
