/**
 * Schema validation functions
 */

function validateSchema(data, schema) {
  const errors = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];

    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push({ field, message: `${field} is required` });
      continue;
    }

    if (value === undefined || value === null) continue;

    if (rules.type && typeof value !== rules.type) {
      errors.push({ field, message: `${field} must be of type ${rules.type}` });
    }

    if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
      errors.push({ field, message: `${field} must be at least ${rules.minLength} characters` });
    }

    if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
      errors.push({ field, message: `${field} must be at most ${rules.maxLength} characters` });
    }

    if (rules.min !== undefined && typeof value === 'number' && value < rules.min) {
      errors.push({ field, message: `${field} must be at least ${rules.min}` });
    }

    if (rules.max !== undefined && typeof value === 'number' && value > rules.max) {
      errors.push({ field, message: `${field} must be at most ${rules.max}` });
    }

    if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
      errors.push({ field, message: `${field} does not match the required pattern` });
    }

    if (rules.enum && !rules.enum.includes(value)) {
      errors.push({ field, message: `${field} must be one of: ${rules.enum.join(', ')}` });
    }

    if (rules.custom && typeof rules.custom === 'function') {
      const customError = rules.custom(value);
      if (customError) {
        errors.push({ field, message: customError });
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateArray(arr, itemSchema) {
  if (!Array.isArray(arr)) {
    return { isValid: false, errors: [{ message: 'Expected an array' }] };
  }

  const allErrors = [];
  arr.forEach((item, index) => {
    const result = validateSchema(item, itemSchema);
    if (!result.isValid) {
      result.errors.forEach((err) => {
        allErrors.push({ ...err, index });
      });
    }
  });

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
  };
}

function createValidator(schema) {
  return (data) => validateSchema(data, schema);
}

module.exports = {
  validateSchema,
  validateArray,
  createValidator,
};
