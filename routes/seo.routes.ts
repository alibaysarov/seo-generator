import { Router } from 'express';
import seoController from '../controllers/seo.controller.js';
import { validateGenerate } from '../validators/seo.validator.js';

const router = Router();

router.post('/generate-seo', validateGenerate, (req, res, next) => {
  seoController.generate(req, res, next);
});

export default router;
