import { CATEGORY_AND_SUPPORTING_GUIDES } from "./category-guides";
import { SEED_GUIDES_PART_1 } from "./guides-part1";
import { SEED_GUIDES_PART_2 } from "./guides-part2";
import { DEVELOPER_TOOL_GUIDES } from "./tools/developer";
import { DOCUMENTS_TOOL_GUIDES } from "./tools/documents";
import { EDUCATION_TOOL_GUIDES } from "./tools/education";
import { EVERYDAY_TOOL_GUIDES } from "./tools/everyday";
import { FINANCE_TOOL_GUIDES } from "./tools/finance";
import { PRODUCTIVITY_TOOL_GUIDES } from "./tools/productivity";
import { WRITING_LIFESTYLE_BUSINESS_GUIDES } from "./tools/writing-lifestyle-business";
import type { SeedGuide } from "./types";

export const ALL_SEED_GUIDES: SeedGuide[] = [
  ...SEED_GUIDES_PART_1,
  ...SEED_GUIDES_PART_2,
  ...EVERYDAY_TOOL_GUIDES,
  ...PRODUCTIVITY_TOOL_GUIDES,
  ...DEVELOPER_TOOL_GUIDES,
  ...EDUCATION_TOOL_GUIDES,
  ...FINANCE_TOOL_GUIDES,
  ...DOCUMENTS_TOOL_GUIDES,
  ...WRITING_LIFESTYLE_BUSINESS_GUIDES,
  ...CATEGORY_AND_SUPPORTING_GUIDES,
];
