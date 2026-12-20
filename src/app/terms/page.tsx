import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "Terms of Use | Dhiraj.blog",
  description: "Terms governing use of educational content on Dhiraj.blog.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]} />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">Terms of Use</h1>
      <div className="editorial-prose mt-6">
        <p>
          All guides, code snippets, and mathematical explanations on Dhiraj.blog are provided for
          general educational purposes “as is”, without warranties of completeness or suitability
          for a specific legal, tax, medical, or financial decision.
        </p>
        <h2>Permitted Use</h2>
        <p>
          You are welcome to read, bookmark, share links to our guides, and reuse small code
          examples from tutorials in your own learning or software projects. Please do not bulk
          scrape, mirror, or republish full articles without permission.
        </p>
        <h2>Source Code License</h2>
        <p>
          The Dhiraj.blog application source code is licensed under the{" "}
          <strong>GNU Affero General Public License v3.0 (AGPL-3.0-only)</strong>. Third-party
          dependencies retain their own respective licenses.
        </p>
        <h2>External Links & Companion Platform</h2>
        <p>
          Dhiraj.blog links directly to verified tools on Dhiraj.app. Any commercial disclosures
          (such as future affiliate links or sponsorships) will always be clearly labeled so
          editorial independence stays transparent.
        </p>
      </div>
    </div>
  );
}
