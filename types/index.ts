import type { Localized } from "@/lib/i18n";

export type { Localized };

export interface PostImage {
  id: number;
  url: string;
  alt: Localized;
  position: number;
}

export interface Post {
  id: number;
  slug: string;
  title: Localized;
  excerpt: Localized;
  body: Localized;
  coverUrl: string | null;
  publishedAt: string; // ISO date
  images: PostImage[];
}

export interface GalleryImage {
  id: number;
  url: string;
  alt: Localized;
  position: number;
}

export interface Course {
  id: number;
  name: Localized;
  description: Localized | null;
  instructor: string | null;
  instructorRole: Localized | null;
  imageUrl: string | null;
  schedule: Localized | null;
  priceLabel: Localized | null;
}

// ---- Already-localized shapes passed from server to client components

export interface Photo {
  url: string;
  alt: string;
}

export interface PostView {
  slug: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
  coverUrl: string | null;
  date: string; // formatted for display
  dateTime: string; // ISO, for <time dateTime>
  images: Photo[];
}

export interface Plan {
  id: number;
  name: Localized;
  priceCents: number;
  period: Localized;
  features: Localized<string[]>;
  highlighted: boolean;
}
