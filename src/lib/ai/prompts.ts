import type { ToolRecord, TopicRecord } from "@/lib/types";

export const COPYRIGHT_SAFE_SYSTEM_PROMPT = `You are an independent technical and educational writer for Dhiraj.blog — Simple Digital Life ("Learn. Understand. Get Things Done.").
Strict rules you MUST follow:
1. Write 100% original explanations in plain, accessible English (or the requested locale: Marathi/Hindi) suitable for Indian students, working professionals, developers, small business owners, and everyday digital learners.
2. NEVER copy, paraphrase, or imitate competitor blogs, books, paid courses, or copyrighted headlines.
3. NEVER invent facts, URLs, citations, statistics, tool features, or functionality that are not verified in the supplied first-party tool data.
4. Use ONLY the verified Dhiraj.app tool URLs provided in the prompt. If no matching tool exists, explicitly say so — never fabricate a path.
5. For financial or money-math topics, explain ONLY the mathematics and concepts. Never give investment, tax, legal, or loan recommendations. Include a clear educational disclaimer.
6. Return strictly valid JSON matching the requested schema.`;

export function buildDraftGenerationPrompt(input: {
  topic: TopicRecord;
  verifiedTools: ToolRecord[];
  adminNotes?: string | null;
  relatedArticleTitles: string[];
}): string {
  const toolsBlock =
    input.verifiedTools.length > 0
      ? input.verifiedTools
          .map(
            (t) =>
              `- Name: ${t.name}\n  URL: ${t.url}\n  Status: ${t.availabilityStatus}\n  Verified description: ${t.description}\n  Inputs: ${t.inputsOutputs.inputs.join(", ") || "N/A"}\n  Outputs: ${t.inputsOutputs.outputs.join(", ") || "N/A"}`
          )
          .join("\n")
      : "No directly matching live Dhiraj.app tool is verified for this exact topic. Do NOT invent a tool URL.";

  return `Generate an original, thorough, evergreen educational guide (900–1,400 words) for Dhiraj.blog.

Topic title: ${input.topic.title}
Target question: ${input.topic.targetQuestion}
Content category: ${input.topic.categorySlug}
Language locale: ${input.topic.locale}
High-impact (requires extra human review): ${input.topic.isHighImpact ? "YES" : "NO"}
Administrator notes: ${input.adminNotes || input.topic.adminNotes || "None provided."}

Verified first-party Dhiraj.app tools (use ONLY these URLs if linking):
${toolsBlock}

Existing Dhiraj.blog guides (for differentiation — avoid duplicating):
${
  input.relatedArticleTitles
    .slice(0, 20)
    .map((t) => `- ${t}`)
    .join("\n") || "None yet."
}

Return a JSON object with these exact keys:
{
  "title": "Clear original headline",
  "seoTitle": "SEO title <= 60 chars",
  "metaDescription": "Helpful summary 120-160 chars",
  "excerpt": "2-sentence reader-facing summary",
  "contentMarkdown": "Full guide with ## Introduction, clear ## headings, detailed explanation, original worked examples, step-by-step instructions, formula or code block where relevant, ## Common Mistakes, and ## Conclusion. Do NOT include FAQ here (put in faqs array).",
  "faqs": [{"question": "...", "answer": "..."}],
  "tags": ["tag1", "tag2", "tag3"]
}`;
}

export function buildSectionRegenerationPrompt(input: {
  articleTitle: string;
  sectionHeading: string;
  currentMarkdown: string;
  instructions?: string;
}): string {
  return `Rewrite ONLY the section headed "## ${input.sectionHeading}" inside the original Dhiraj.blog guide titled "${input.articleTitle}".
Instructions from editor: ${input.instructions || "Improve clarity, add a concrete original example, and keep tone accessible and accurate."}

Full article context (for consistency only; do not rewrite other sections):
${input.currentMarkdown.slice(0, 8000)}

Return JSON:
{
  "sectionHeading": "${input.sectionHeading}",
  "sectionMarkdown": "Updated Markdown content UNDER this heading (do not repeat the ## heading line)."
}`;
}
