import { GenerateSeoDto, SeoResult } from '../types/seo.types.js';
import { HttpError } from '../errors/http-error.js';
import { HttpStatus } from '../types/http-status.enum.js';

const FETCH_TIMEOUT_MS = 30_000;
const FLOWISE_URL = process.env.FLOWISE_URL ?? 'http://flowise:3000';
const FLOWISE_CHATFLOW_ID = process.env.FLOWISE_CHATFLOW_ID ?? '';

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
                        overrideConfig: {
                            promptValues: {
                                productName: dto.productName,
                                category: dto.category,
                                keywords: dto.keywords.join(', '),
                            },
                        },
                    }),
                    signal: controller.signal,
                }
            );
        } catch (err) {
            console.error(err)
            if (err instanceof Error && err.name === 'AbortError') {
                throw new HttpError(HttpStatus.GATEWAY_TIMEOUT, 'LLM request timed out');
            }
            throw err;
        } finally {
            clearTimeout(timer);
        }

        if (!response.ok) {
            const data = await response.json()
            console.error(data);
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
}

export default new SeoGenerateService();
