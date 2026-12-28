export type CategoryId = 'text' | 'qr' | 'developer' | 'security' | 'images' | 'pdf' | 'media';

export interface CategoryDefinition {
  id: CategoryId;
  slug: string;
  name: string;
  description: string;
  icon: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'images',
    slug: 'images',
    name: 'Image Tools',
    description: 'Compress, resize, crop, and convert images privately on your device.',
    icon: 'image',
  },
  {
    id: 'pdf',
    slug: 'pdf',
    name: 'PDF Tools',
    description: 'Merge, split, and convert PDF files in your browser with no uploads.',
    icon: 'files',
  },
  {
    id: 'media',
    slug: 'video-audio',
    name: 'Video & Audio',
    description: 'Extract audio, compress, trim, and capture frames from video right in your browser.',
    icon: 'sparkles',
  },
  {
    id: 'qr',
    slug: 'qr-barcodes',
    name: 'QR & Barcodes',
    description: 'Create and scan QR codes and barcodes privately on your device.',
    icon: 'qr-code',
  },
  {
    id: 'calculators',
    slug: 'calculators',
    name: 'Calculators',
    description: 'Age, percentage, loan EMI, GPA, unit, matric/inter, zakat, and subnet calculators.',
    icon: 'calculator',
  },
  {
    id: 'network',
    slug: 'network',
    name: 'Network & IP Tools',
    description: 'Check your IP, look up IP or DNS records, and test internet speed.',
    icon: 'search',
  },
  {
    id: 'text',
    slug: 'text',
    name: 'Text Tools',
    description: 'Count, format, clean, and compare plain text directly in your browser.',
    icon: 'file-text',
  },
  {
    id: 'developer',
    slug: 'developer',
    name: 'Developer Tools',
    description: 'Format JSON, encode Base64, and inspect JWT tokens with zero uploads.',
    icon: 'braces',
  },
  {
    id: 'security',
    slug: 'security',
    name: 'Security Tools',
    description: 'Generate strong passwords and cryptographic hashes locally in your browser.',
    icon: 'shield',
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
