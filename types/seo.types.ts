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
