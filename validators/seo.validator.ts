import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { HttpStatus } from '../types/http-status.enum.js';

const generateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  category: Joi.string().min(2).max(50).required(),
  keywords: Joi.array().items(Joi.string()).min(1).max(10).required(),
});

export function validateGenerate(req: Request, res: Response, next: NextFunction): void {
  const { error } = generateSchema.validate(req.body);
  if (error) {
    res.status(HttpStatus.BAD_REQUEST).json({ error: error.details[0].message });
    return;
  }
  next();
}
