import type { ObjectSchema } from 'joi';
import { ValidationError } from '../errors';

export interface ValidationResult {
  success: boolean;
  error?: string;
}

export const validate = (schema: ObjectSchema, data: unknown): ValidationResult => {
  const { error, value } = schema.validate(data, { abortEarly: true, stripUnknown: true });
  if (error) {
    return { success: false, error: error.details[0].message };
  }
  return { success: true };
};
