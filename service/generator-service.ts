import OpenAI from 'openai';
import { GenerateSeoDto, SeoResult } from '../types/seo.types.js';
import { HttpError } from '../errors/http-error.js';
import { HttpStatus } from '../types/http-status.enum.js';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
/**
 * 
 * Generate SEO content for a product.
 *  Return JSON with exactly these fields: title, description, metaDescription, h1,bullets.
    Product name: {productName}
    Category: {category}
    Keywords: {keywords}
 * 
 * 
 */
class SeoGenerateService {

    async generateFetch(dto: GenerateSeoDto): Promise<SeoResult> {
        const response = await fetch(
            "http://localhost:3000/api/v1/prediction/5a8ea64f-426e-416d-9385-c7d84ad8889d",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: `Product name: ${dto.productName}\nCategory: ${dto.category}\nKeywords: ${dto.keywords.join(', ')}`,
                })
            }
        );
        const result = await response.json();
        return result as SeoResult;
    }

    async generate(dto: GenerateSeoDto): Promise<SeoResult> {
        const prompt = `Generate SEO content for a product. Return JSON with exactly these fields: title, description, metaDescription, h1,bullets.
Product name: ${dto.productName}
Category: ${dto.category}
Keywords: ${dto.keywords.join(', ')}`;

        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
        });
        const result = completion.choices[0].message.content!
        if (result == "") {

        }
        return JSON.parse(completion.choices[0].message.content!) as SeoResult;
    }
}

export default new SeoGenerateService();
