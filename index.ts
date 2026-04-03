import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import seoRoutes from './routes/seo.routes.js';
import { HttpError } from './errors/http-error.js';
import { HttpStatus } from './types/http-status.enum.js';

const app = express();
const APP_PORT = process.env.APP_PORT ?? 3000;

app.use(express.json());

app.use('/api', seoRoutes);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  res.status(HttpStatus.INTERNAL_ERROR).json({ message: 'Internal server error' });
});

app.listen(APP_PORT, () => {
  console.log(`Server running on port ${APP_PORT}`);
});
