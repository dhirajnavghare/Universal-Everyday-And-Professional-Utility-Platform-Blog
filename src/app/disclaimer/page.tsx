import { FINANCIAL_DISCLAIMER_TEXT } from "@/lib/constants";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "Disclaimer | Dhiraj.blog",
  description: "Educational scope and non-advice disclaimer for Dhiraj.blog.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]} />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">Disclaimer</h1>
      <div className="editorial-prose mt-6">
        <blockquote>
          <p>{FINANCIAL_DISCLAIMER_TEXT}</p>
        </blockquote>
        <p>
          Although worked calculations and code snippets undergo automated verification before
          publication, rounding conventions, bank contracts, tax laws, university formulas, and
          software library versions can vary. Always double-check authoritative sources before
          relying on a figure for official filings or binding agreements.
        </p>
      </div>
    </div>
  );
}
