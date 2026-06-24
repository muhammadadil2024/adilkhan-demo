const {
  chunk,
  flatten,
  unique,
  intersection,
  difference,
  groupBy,
  shuffle,
  sortBy,
  compact,
  zip,
} = require('../../src/utils/array');

describe('Array Utils', () => {
  describe('chunk', () => {
    test('splits array into chunks of given size', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    });

    test('returns single chunk if size >= array length', () => {
      expect(chunk([1, 2, 3], 5)).toEqual([[1, 2, 3]]);
    });

    test('returns empty array for non-array input', () => {
      expect(chunk(null, 2)).toEqual([]);
    });

    test('returns empty array for size < 1', () => {
      expect(chunk([1, 2], 0)).toEqual([]);
    });

    test('handles empty array', () => {
      expect(chunk([], 3)).toEqual([]);
    });
  });

  describe('flatten', () => {
    test('flattens nested arrays', () => {
      expect(flatten([1, [2, [3, [4]]]])).toEqual([1, 2, 3, 4]);
    });

    test('flattens to specified depth', () => {
      expect(flatten([1, [2, [3, [4]]]], 1)).toEqual([1, 2, [3, [4]]]);
    });

    test('returns empty array for non-array input', () => {
      expect(flatten('not an array')).toEqual([]);
    });

    test('handles already flat arrays', () => {
      expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);
    });
  });

  describe('unique', () => {
    test('removes duplicate values', () => {
      expect(unique([1, 2, 2, 3, 3, 3])).toEqual([1, 2, 3]);
    });

    test('works with strings', () => {
      expect(unique(['a', 'b', 'a', 'c'])).toEqual(['a', 'b', 'c']);
    });

    test('returns empty array for non-array input', () => {
      expect(unique(null)).toEqual([]);
    });

    test('handles empty array', () => {
      expect(unique([])).toEqual([]);
    });
  });

  describe('intersection', () => {
    test('returns common elements', () => {
      expect(intersection([1, 2, 3], [2, 3, 4])).toEqual([2, 3]);
    });

    test('returns empty array when no common elements', () => {
      expect(intersection([1, 2], [3, 4])).toEqual([]);
    });

    test('returns empty array for non-array input', () => {
      expect(intersection(null, [1, 2])).toEqual([]);
      expect(intersection([1, 2], null)).toEqual([]);
    });
  });

  describe('difference', () => {
    test('returns elements in first array not in second', () => {
      expect(difference([1, 2, 3], [2, 3, 4])).toEqual([1]);
    });

    test('returns all elements when no overlap', () => {
      expect(difference([1, 2], [3, 4])).toEqual([1, 2]);
    });

    test('returns empty array for non-array input', () => {
      expect(difference(null, [1])).toEqual([]);
      expect(difference([1], null)).toEqual([]);
    });
  });

  describe('groupBy', () => {
    test('groups by object key', () => {
      const items = [
        { type: 'a', val: 1 },
        { type: 'b', val: 2 },
        { type: 'a', val: 3 },
      ];
      const result = groupBy(items, 'type');
      expect(result.a).toHaveLength(2);
      expect(result.b).toHaveLength(1);
    });

    test('groups by function', () => {
      const items = [1, 2, 3, 4, 5];
      const result = groupBy(items, (n) => (n % 2 === 0 ? 'even' : 'odd'));
      expect(result.even).toEqual([2, 4]);
      expect(result.odd).toEqual([1, 3, 5]);
    });

    test('returns empty object for non-array input', () => {
      expect(groupBy(null, 'key')).toEqual({});
    });
  });

  describe('shuffle', () => {
    test('returns array of same length', () => {
      const arr = [1, 2, 3, 4, 5];
      expect(shuffle(arr)).toHaveLength(5);
    });

    test('contains same elements', () => {
      const arr = [1, 2, 3, 4, 5];
      expect(shuffle(arr).sort()).toEqual(arr.sort());
    });

    test('does not modify original array', () => {
      const arr = [1, 2, 3, 4, 5];
      const original = [...arr];
      shuffle(arr);
      expect(arr).toEqual(original);
    });

    test('returns empty array for non-array input', () => {
      expect(shuffle(null)).toEqual([]);
    });
  });

  describe('sortBy', () => {
    test('sorts by object key ascending', () => {
      const items = [{ age: 30 }, { age: 20 }, { age: 25 }];
      const result = sortBy(items, 'age');
      expect(result[0].age).toBe(20);
      expect(result[2].age).toBe(30);
    });

    test('sorts by object key descending', () => {
      const items = [{ age: 30 }, { age: 20 }, { age: 25 }];
      const result = sortBy(items, 'age', 'desc');
      expect(result[0].age).toBe(30);
      expect(result[2].age).toBe(20);
    });

    test('sorts by function', () => {
      const items = ['banana', 'apple', 'cherry'];
      const result = sortBy(items, (s) => s.length);
      expect(result[0]).toBe('apple');
    });

    test('returns empty array for non-array input', () => {
      expect(sortBy(null, 'key')).toEqual([]);
    });

    test('does not modify original array', () => {
      const items = [{ age: 30 }, { age: 20 }];
      const original = [...items];
      sortBy(items, 'age');
      expect(items).toEqual(original);
    });
  });

  describe('compact', () => {
    test('removes falsy values', () => {
      expect(compact([0, 1, false, 2, '', 3, null, undefined, NaN])).toEqual([1, 2, 3]);
    });

    test('returns empty array for non-array input', () => {
      expect(compact(null)).toEqual([]);
    });

    test('returns same array if no falsy values', () => {
      expect(compact([1, 2, 3])).toEqual([1, 2, 3]);
    });
  });

  describe('zip', () => {
    test('zips multiple arrays together', () => {
      expect(zip([1, 2], ['a', 'b'], [true, false])).toEqual([
        [1, 'a', true],
        [2, 'b', false],
      ]);
    });

    test('handles arrays of different lengths', () => {
      expect(zip([1, 2, 3], ['a', 'b'])).toEqual([
        [1, 'a'],
        [2, 'b'],
        [3, undefined],
      ]);
    });

    test('handles empty arrays', () => {
      expect(zip([], [])).toEqual([]);
    });
  });
});
