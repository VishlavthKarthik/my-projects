const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];
    for (const [field, rules] of Object.entries(schema)) {
      const val = req.body[field];

      if (rules.required && (val === undefined || val === null || val === '')) {
        errors.push({ field, message: `${field} is required` });
        continue;
      }

      if (val !== undefined && val !== null && val !== '') {
        if (rules.type === 'string' && typeof val !== 'string') {
          errors.push({ field, message: `${field} must be a string` });
        }
        if (rules.type === 'number' && isNaN(Number(val))) {
          errors.push({ field, message: `${field} must be a number` });
        }
        if (rules.minLength && typeof val === 'string' && val.length < rules.minLength) {
          errors.push({ field, message: `${field} must be at least ${rules.minLength} characters` });
        }
        if (rules.enum && !rules.enum.includes(val)) {
          errors.push({ field, message: `${field} must be one of: ${rules.enum.join(', ')}` });
        }
        if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          errors.push({ field, message: `${field} must be a valid email address` });
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
};

module.exports = validate;
