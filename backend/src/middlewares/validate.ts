import { Request, Response, NextFunction } from 'express';
import type { ObjectSchema } from 'joi';
import { ValidationError } from '../errors';

export const validateRequest = (schema: ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body, { abortEarly: true, stripUnknown: true });
    if (error) {
      throw new ValidationError(error.details[0].message);
    }
    next();
  };
};

export default validateRequest;
