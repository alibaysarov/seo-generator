import OpenAI from 'openai';
import { GenerateSeoDto, SeoResult } from '../types/seo.types.js';
import { HttpError } from '../errors/http-error.js';
import { HttpStatus } from '../types/http-status.enum.js';

const FETCH_TIMEOUT_MS = 30_000;
const FLOWISE_URL = process.env.FLOWISE_URL ?? 'http://flowise:3000';
const FLOWISE_CHATFLOW_ID = process.env.FLOWISE_CHATFLOW_ID ?? '';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

class SeoGenerateService {

    async generateFetch(dto: GenerateSeoDto): Promise<SeoResult> {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        let response: Response;
        try {
            response = await fetch(
                `${FLOWISE_URL}/api/v1/prediction/${FLOWISE_CHATFLOW_ID}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        question: `Product name: ${dto.productName}\nCategory: ${dto.category}\nKeywords: ${dto.keywords.join(', ')}`,
                    }),
                    signal: controller.signal,
                }
            );
        } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') {
                throw new HttpError(HttpStatus.GATEWAY_TIMEOUT, 'LLM request timed out');
            }
            throw err;
        } finally {
            clearTimeout(timer);
        }

        if (!response.ok) {
            throw new HttpError(HttpStatus.INTERNAL_ERROR, `LLM service responded with status ${response.status}`);
        }

        let raw: unknown;
        try {
            raw = await response.json();
        } catch {
            throw new HttpError(HttpStatus.INTERNAL_ERROR, 'LLM returned invalid JSON');
        }

        if (!raw || typeof raw !== 'object') {
            throw new HttpError(HttpStatus.INTERNAL_ERROR, 'LLM returned an empty response');
        }

        return raw as SeoResult;
    }

    async generate(dto: GenerateSeoDto): Promise<SeoResult> {
        const prompt = `Generate SEO content for a product. Return JSON with exactly these fields: title, description, metaDescription, h1,bullets.
Product name: ${dto.productName}
Category: ${dto.category}
Keywords: ${dto.keywords.join(', ')}`;

        let completion: Awaited<ReturnType<typeof openai.chat.completions.create>>;
        try {
            completion = await openai.chat.completions.create(
                {
                    model: 'gpt-4o-mini',
                    messages: [{ role: 'user', content: prompt }],
                    response_format: { type: 'json_object' },
                },
                { timeout: FETCH_TIMEOUT_MS }
            );
        } catch (err) {
            if (err instanceof Error && err.name === 'APIConnectionTimeoutError') {
                throw new HttpError(HttpStatus.GATEWAY_TIMEOUT, 'LLM request timed out');
            }
            throw err;
        }

        const content = completion.choices[0]?.message?.content ?? '';

        if (!content.trim()) {
            throw new HttpError(HttpStatus.INTERNAL_ERROR, 'LLM returned an empty response');
        }

        let parsed: unknown;
        try {
            parsed = JSON.parse(content);
        } catch {
            throw new HttpError(HttpStatus.INTERNAL_ERROR, 'LLM returned invalid JSON');
        }

        return parsed as SeoResult;
    }
}

export default new SeoGenerateService();
