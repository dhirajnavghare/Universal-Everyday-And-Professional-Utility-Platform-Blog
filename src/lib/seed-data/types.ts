import type {
  ArticleStatus,
  CalculationCheck,
  CodeCheck,
  FaqItem,
  SupportedLocale,
} from "@/lib/types";

export interface SeedGuide {
  slug: string;
  routePrefix: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  categorySlug: string;
  locale: SupportedLocale;
  status: ArticleStatus;
  primaryToolSlug: string | null;
  toolSlugs: string[];
  tags: string[];
  isHighImpact: boolean;
  furtherReadingSlugs: string[];
  faqs: FaqItem[];
  calculationChecks: CalculationCheck[];
  codeChecks: CodeCheck[];
  contentMarkdown: string;
  /**
   * Optional classification for build-time coverage auditing.
   * Only "tool" guides count toward verified 85/85 tool-specific coverage.
   */
  guideKind?: "tool" | "category" | "supporting";
  /** For guideKind === "category", the exact Dhiraj.app tool category slug covered. */
  coveredCategorySlug?: string;
}
