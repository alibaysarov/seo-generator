---
description: "Use when creating routes, services, controllers, validators, or OpenAI integration in this SEO product description generator. Covers TypeScript conventions, Express structure, Joi validation, and OpenAI API usage."
applyTo: "**/*.ts"
---

# SEO Generator — Project Instructions

## Stack

- **Runtime**: Node.js with ES Modules (`"type": "module"` in package.json)
- **Framework**: Express 5
- **Language**: TypeScript (strict mode)
- **AI**: OpenAI API (`openai` npm package)
- **Validation**: Joi
- **Dev server**: nodemon

---

## Project Structure

Follow this layout. Do not deviate without a clear reason:

```
index.ts              ← Express app bootstrap
service/
  generator-service.ts  ← OpenAI calls and prompt logic
routes/
  seo.routes.ts         ← Express router
controllers/
  seo.controller.ts     ← Request/response handling
validators/
  seo.validator.ts      ← Joi schemas
types/
  seo.types.ts          ← Shared TypeScript interfaces/types
```

---

## TypeScript Rules

- Always declare explicit return types on functions and class methods
- Use `interface` for data shapes (DTOs, request/response bodies)
- Use `type` for unions, aliases, and utility types
- Never use `any` — prefer `unknown` with type guards if the shape is uncertain
- All interfaces for request bodies must be defined in `types/`

Example DTO:
```ts
// types/seo.types.ts
export interface GenerateSeoDto {
  productName: string;
  category: string;
  keywords: string[];
}

export interface SeoResult {
  title: string;
  description: string;
  metaDescription: string;
}
```

---

## Express Conventions

- Mount all routes in `index.ts` using `app.use()`
- Each route file exports a single `Router` instance
- Controllers are plain classes with async methods; they do not contain business logic
- Use `res.status(code).json(payload)` — never `res.send()` for JSON
- Error responses must follow this shape:

```ts
{ error: string }          // 4xx client errors
{ message: string }        // 5xx server errors (no internal details)
```

- Use `next(error)` to forward errors to the global error handler

---

## Joi Validation

- Define all Joi schemas in `validators/`
- Apply validation as Express middleware before the controller
- On validation failure return `400` with `{ error: details[0].message }`

```ts
// validators/seo.validator.ts
import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

const generateSchema = Joi.object({
  productName: Joi.string().min(2).max(100).required(),
  category: Joi.string().min(2).max(50).required(),
  keywords: Joi.array().items(Joi.string()).min(1).max(10).required(),
});

export function validateGenerate(req: Request, res: Response, next: NextFunction): void {
  const { error } = generateSchema.validate(req.body);
  if (error) {
    res.status(400).json({ error: error.details[0].message });
    return;
  }
  next();
}
```

---

## OpenAI API Usage

- All OpenAI calls live in `service/generator-service.ts`
- Read the API key from `process.env.OPENAI_API_KEY` — never hard-code tokens
- Use the `openai` package with `new OpenAI({ apiKey: process.env.OPENAI_API_KEY })`
- Preferred model: `gpt-4o-mini` (fast and cost-efficient for text generation)
- Always use `chat.completions.create` with `messages` array
- Structure the prompt so the model returns JSON — use `response_format: { type: 'json_object' }` when supported
- Handle OpenAI errors explicitly; surface a generic `500` to the client

```ts
import OpenAI from 'openai';
import { GenerateSeoDto, SeoResult } from '../types/seo.types.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

class SeoGenerateService {
  async generate(dto: GenerateSeoDto): Promise<SeoResult> {
    const prompt = `Generate SEO content for a product in JSON format with fields: title, description, metaDescription.
Product name: ${dto.productName}
Category: ${dto.category}
Keywords: ${dto.keywords.join(', ')}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    return JSON.parse(completion.choices[0].message.content!) as SeoResult;
  }
}

export default new SeoGenerateService();
```

---

## Environment Variables

- Use a `.env` file at the project root (never commit it)
- Required vars:

```
OPENAI_API_KEY=sk-...
PORT=3000
```

- Load with `dotenv` (`import 'dotenv/config'` at the top of `index.ts`)

---

## ES Module Imports

Because `"type": "module"` is set, all local imports **must** include the `.js` extension, even when the source file is `.ts`:

```ts
// correct
import SeoGenerateService from '../service/generator-service.js';

// wrong
import SeoGenerateService from '../service/generator-service';
```

---

## Naming Conventions

| Artifact | Convention | Example |
|---|---|---|
| Files | kebab-case | `generator-service.ts` |
| Classes | PascalCase | `SeoGenerateService` |
| Interfaces | PascalCase + suffix | `GenerateSeoDto`, `SeoResult` |
| Variables / parameters | camelCase | `productName` |
| Route paths | kebab-case | `/api/seo/generate` |

---

## API Endpoint

The single public endpoint for this project:

```
POST /api/seo/generate
Content-Type: application/json

{
  "productName": "Wireless Headphones",
  "category": "Electronics",
  "keywords": ["noise cancelling", "bluetooth", "over-ear"]
}
```

Success response `200`:
```json
{
  "title": "...",
  "description": "...",
  "metaDescription": "..."
}
```
