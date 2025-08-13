"use strict";
// src/utils/validation.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateInput = void 0;
/**
 * Validates input data against a defined schema and required fields.
 * @param data The input data object.
 * @param schema An object where keys are field names and values are RegExp or a validation function.
 * @param requiredFields An array of field names that are mandatory.
 * @returns An array of error messages.
 */
const validateInput = (data, schema, requiredFields) => {
    const errors = [];
    // Check for required fields
    requiredFields.forEach(field => {
        if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
            errors.push(`${field} is required.`);
        }
    });
    // Validate against schema rules
    for (const key in schema) {
        if (data[key] !== undefined && data[key] !== null && data[key].toString().trim() !== '') { // Only validate if field is present and not empty
            const rule = schema[key];
            if (rule instanceof RegExp) {
                if (!rule.test(data[key].toString())) {
                    errors.push(`Invalid format for ${key}.`);
                }
            }
            else if (typeof rule === 'function') {
                if (!rule(data[key])) {
                    errors.push(`Validation failed for ${key}.`);
                }
            }
        }
    }
    return errors;
};
exports.validateInput = validateInput;
