import { Request, Response, NextFunction } from 'express';
import generatorService from '../service/generator-service.js';
import { GenerateSeoDto } from '../types/seo.types.js';
import { HttpError } from '../errors/http-error.js';
import { HttpStatus } from '../types/http-status.enum.js';

class SeoController {
  async generate(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = req.body as GenerateSeoDto;
      
      const result = await generatorService.generateFetch(dto);
    //   const result = await generatorService.generate(dto);
      res.status(HttpStatus.OK).json(result);
    } catch (err) {
      console.error(err);
      if (err instanceof HttpError) {
        next(err);
      } else {
        
        next(new HttpError(HttpStatus.INTERNAL_ERROR, 'Failed to generate SEO content'));
      }
    }
  }
}

export default new SeoController();
