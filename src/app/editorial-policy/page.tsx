import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "Editorial & Copyright Policy | Dhiraj.blog",
  description:
    "Our strict originality, copyright compliance, AI transparency, and asset-licensing standards.",
  path: "/editorial-policy",
});

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Editorial & Copyright Policy" }]}
      />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">
        Editorial & Copyright Policy
      </h1>
      <div className="editorial-prose mt-6">
        <h2>Strict Prohibition Against Copying</h2>
        <p>
          Dhiraj.blog does not scrape competitor blogs, rewrite third-party articles, copy paid
          tutorials/books, or reuse unlicensed photographs, diagrams, or illustrations. Every guide
          is written independently using first-party tool metadata, original examples, and
          independently verified mathematical or technical concepts.
        </p>
        <h2>AI Assistance & Human Oversight</h2>
        <p>
          Where AI assistance (via the Gemini API) is used to draft outlines or explanations, it
          operates under strict original-content prompts using first-party material only. AI
          generation is never treated as proof of copyright safety or accuracy:
        </p>
        <ul>
          <li>
            All AI-generated drafts enter a review queue and cannot publish without human approval
            by default.
          </li>
          <li>
            Internal similarity screening flags overlap against existing Dhiraj.blog articles (as a
            screening signal, not a legal guarantee).
          </li>
          <li>
            Financial and high-impact educational topics require extra human review and explicit
            non-advice disclaimers.
          </li>
        </ul>
        <h2>Asset Licence Register</h2>
        <p>
          Every external icon, font, illustration, or media asset used on Dhiraj.blog is logged in
          our internal Asset Licence Register with its source URL, author/vendor, licence name, and
          attribution terms.
        </p>
      </div>
    </div>
  );
}
