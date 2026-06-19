export type TArticle = {
  id: string;
  title: string;
  slug: string;
  content: string;
  ctaEnabled: boolean;
  ctaText: string | null;
  createdAt: Date;
};
