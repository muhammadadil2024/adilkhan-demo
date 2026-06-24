const EventEmitter = require('../../src/services/eventEmitter');

describe('EventEmitter Service', () => {
  let emitter;

  beforeEach(() => {
    emitter = new EventEmitter();
  });

  describe('on', () => {
    test('registers a listener for an event', () => {
      const fn = jest.fn();
      emitter.on('test', fn);
      expect(emitter.listenerCount('test')).toBe(1);
    });

    test('throws if callback is not a function', () => {
      expect(() => emitter.on('test', 'not a function')).toThrow('Callback must be a function');
    });

    test('returns the emitter for chaining', () => {
      const result = emitter.on('test', () => {});
      expect(result).toBe(emitter);
    });

    test('warns when max listeners exceeded', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      emitter.setMaxListeners(2);
      emitter.on('test', () => {});
      emitter.on('test', () => {});
      emitter.on('test', () => {});
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('MaxListenersExceededWarning'));
      warnSpy.mockRestore();
    });
  });

  describe('once', () => {
    test('registers a one-time listener', () => {
      const fn = jest.fn();
      emitter.once('test', fn);
      emitter.emit('test');
      emitter.emit('test');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    test('throws if callback is not a function', () => {
      expect(() => emitter.once('test', null)).toThrow('Callback must be a function');
    });

    test('returns the emitter for chaining', () => {
      const result = emitter.once('test', () => {});
      expect(result).toBe(emitter);
    });
  });

  describe('emit', () => {
    test('calls all listeners for an event', () => {
      const fn1 = jest.fn();
      const fn2 = jest.fn();
      emitter.on('test', fn1);
      emitter.on('test', fn2);
      emitter.emit('test');
      expect(fn1).toHaveBeenCalled();
      expect(fn2).toHaveBeenCalled();
    });

    test('passes arguments to listeners', () => {
      const fn = jest.fn();
      emitter.on('test', fn);
      emitter.emit('test', 'arg1', 'arg2');
      expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
    });

    test('returns true when listeners are called', () => {
      emitter.on('test', () => {});
      expect(emitter.emit('test')).toBe(true);
    });

    test('returns false when no listeners exist', () => {
      expect(emitter.emit('nonexistent')).toBe(false);
    });

    test('removes once listeners after first emit', () => {
      const fn = jest.fn();
      emitter.once('test', fn);
      emitter.emit('test');
      expect(emitter.listenerCount('test')).toBe(0);
    });
  });

  describe('off', () => {
    test('removes a specific listener', () => {
      const fn = jest.fn();
      emitter.on('test', fn);
      emitter.off('test', fn);
      emitter.emit('test');
      expect(fn).not.toHaveBeenCalled();
    });

    test('returns the emitter for chaining', () => {
      const result = emitter.off('test', () => {});
      expect(result).toBe(emitter);
    });

    test('does nothing if event does not exist', () => {
      expect(() => emitter.off('nonexistent', () => {})).not.toThrow();
    });

    test('cleans up empty event arrays', () => {
      const fn = jest.fn();
      emitter.on('test', fn);
      emitter.off('test', fn);
      expect(emitter.eventNames()).not.toContain('test');
    });
  });

  describe('removeAllListeners', () => {
    test('removes all listeners for a specific event', () => {
      emitter.on('test', () => {});
      emitter.on('test', () => {});
      emitter.on('other', () => {});
      emitter.removeAllListeners('test');
      expect(emitter.listenerCount('test')).toBe(0);
      expect(emitter.listenerCount('other')).toBe(1);
    });

    test('removes all listeners when no event specified', () => {
      emitter.on('test', () => {});
      emitter.on('other', () => {});
      emitter.removeAllListeners();
      expect(emitter.eventNames()).toEqual([]);
    });

    test('returns the emitter for chaining', () => {
      const result = emitter.removeAllListeners();
      expect(result).toBe(emitter);
    });
  });

  describe('listenerCount', () => {
    test('returns 0 for unknown event', () => {
      expect(emitter.listenerCount('unknown')).toBe(0);
    });

    test('returns correct count', () => {
      emitter.on('test', () => {});
      emitter.on('test', () => {});
      expect(emitter.listenerCount('test')).toBe(2);
    });
  });

  describe('eventNames', () => {
    test('returns all registered event names', () => {
      emitter.on('foo', () => {});
      emitter.on('bar', () => {});
      expect(emitter.eventNames()).toEqual(['foo', 'bar']);
    });

    test('returns empty array when no events', () => {
      expect(emitter.eventNames()).toEqual([]);
    });
  });

  describe('setMaxListeners', () => {
    test('sets max listeners', () => {
      emitter.setMaxListeners(20);
      expect(emitter.getMaxListeners()).toBe(20);
    });

    test('throws for negative number', () => {
      expect(() => emitter.setMaxListeners(-1)).toThrow('MaxListeners must be a non-negative number');
    });

    test('throws for non-number', () => {
      expect(() => emitter.setMaxListeners('five')).toThrow('MaxListeners must be a non-negative number');
    });

    test('returns the emitter for chaining', () => {
      const result = emitter.setMaxListeners(5);
      expect(result).toBe(emitter);
    });
  });

  describe('getMaxListeners', () => {
    test('returns default max listeners (10)', () => {
      expect(emitter.getMaxListeners()).toBe(10);
    });
  });
});
