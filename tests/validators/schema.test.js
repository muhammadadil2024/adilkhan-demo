const { validateSchema, validateArray, createValidator } = require('../../src/validators/schema');

describe('Schema Validators', () => {
  describe('validateSchema', () => {
    test('passes validation for valid data', () => {
      const schema = {
        name: { required: true, type: 'string', minLength: 2 },
        age: { required: true, type: 'number', min: 0 },
      };
      const result = validateSchema({ name: 'Alice', age: 30 }, schema);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('fails for missing required fields', () => {
      const schema = {
        name: { required: true, type: 'string' },
      };
      const result = validateSchema({}, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('required');
    });

    test('fails for empty string on required field', () => {
      const schema = {
        name: { required: true, type: 'string' },
      };
      const result = validateSchema({ name: '' }, schema);
      expect(result.isValid).toBe(false);
    });

    test('fails for null on required field', () => {
      const schema = {
        name: { required: true, type: 'string' },
      };
      const result = validateSchema({ name: null }, schema);
      expect(result.isValid).toBe(false);
    });

    test('skips validation for undefined optional fields', () => {
      const schema = {
        email: { type: 'string' },
      };
      const result = validateSchema({}, schema);
      expect(result.isValid).toBe(true);
    });

    test('skips validation for null optional fields', () => {
      const schema = {
        email: { type: 'string' },
      };
      const result = validateSchema({ email: null }, schema);
      expect(result.isValid).toBe(true);
    });

    test('fails for wrong type', () => {
      const schema = {
        age: { type: 'number' },
      };
      const result = validateSchema({ age: 'thirty' }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('type');
    });

    test('fails for minLength violation', () => {
      const schema = {
        name: { type: 'string', minLength: 3 },
      };
      const result = validateSchema({ name: 'ab' }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('at least 3 characters');
    });

    test('fails for maxLength violation', () => {
      const schema = {
        name: { type: 'string', maxLength: 5 },
      };
      const result = validateSchema({ name: 'toolongname' }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('at most 5 characters');
    });

    test('fails for min violation', () => {
      const schema = {
        age: { type: 'number', min: 0 },
      };
      const result = validateSchema({ age: -1 }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('at least 0');
    });

    test('fails for max violation', () => {
      const schema = {
        age: { type: 'number', max: 150 },
      };
      const result = validateSchema({ age: 200 }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('at most 150');
    });

    test('fails for pattern violation', () => {
      const schema = {
        code: { type: 'string', pattern: /^[A-Z]{3}$/ },
      };
      const result = validateSchema({ code: 'abc' }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('pattern');
    });

    test('passes for valid pattern', () => {
      const schema = {
        code: { type: 'string', pattern: /^[A-Z]{3}$/ },
      };
      const result = validateSchema({ code: 'ABC' }, schema);
      expect(result.isValid).toBe(true);
    });

    test('fails for enum violation', () => {
      const schema = {
        status: { enum: ['active', 'inactive'] },
      };
      const result = validateSchema({ status: 'deleted' }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toContain('must be one of');
    });

    test('passes for valid enum value', () => {
      const schema = {
        status: { enum: ['active', 'inactive'] },
      };
      const result = validateSchema({ status: 'active' }, schema);
      expect(result.isValid).toBe(true);
    });

    test('supports custom validation', () => {
      const schema = {
        age: {
          type: 'number',
          custom: (val) => (val % 2 !== 0 ? 'Must be even' : null),
        },
      };
      const result = validateSchema({ age: 3 }, schema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toBe('Must be even');
    });

    test('passes custom validation when valid', () => {
      const schema = {
        age: {
          type: 'number',
          custom: (val) => (val % 2 !== 0 ? 'Must be even' : null),
        },
      };
      const result = validateSchema({ age: 4 }, schema);
      expect(result.isValid).toBe(true);
    });

    test('collects multiple errors', () => {
      const schema = {
        name: { required: true, type: 'string' },
        age: { required: true, type: 'number' },
      };
      const result = validateSchema({}, schema);
      expect(result.errors).toHaveLength(2);
    });
  });

  describe('validateArray', () => {
    test('validates all items against schema', () => {
      const itemSchema = {
        name: { required: true, type: 'string' },
      };
      const result = validateArray([{ name: 'Alice' }, { name: 'Bob' }], itemSchema);
      expect(result.isValid).toBe(true);
    });

    test('fails for invalid items', () => {
      const itemSchema = {
        name: { required: true, type: 'string' },
      };
      const result = validateArray([{ name: 'Alice' }, {}], itemSchema);
      expect(result.isValid).toBe(false);
      expect(result.errors[0].index).toBe(1);
    });

    test('returns error for non-array input', () => {
      const result = validateArray('not an array', {});
      expect(result.isValid).toBe(false);
      expect(result.errors[0].message).toBe('Expected an array');
    });

    test('passes for empty array', () => {
      const result = validateArray([], { name: { required: true } });
      expect(result.isValid).toBe(true);
    });
  });

  describe('createValidator', () => {
    test('creates a reusable validator function', () => {
      const schema = {
        email: { required: true, type: 'string' },
      };
      const validate = createValidator(schema);
      expect(validate({ email: 'test@test.com' }).isValid).toBe(true);
      expect(validate({}).isValid).toBe(false);
    });
  });
});
