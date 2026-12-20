import { BRAND } from "@/lib/constants";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "Contact | Dhiraj.blog",
  description: "Contact Dhiraj.blog for factual corrections, feedback, or copyright inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">Contact</h1>
      <div className="editorial-prose mt-6">
        <p>
          Spot an error in a formula, broken link, outdated tool reference, or Marathi/Hindi
          phrasing issue? Feedback helps keep these guides accurate and genuinely useful.
        </p>
        {BRAND.contactEmail ? (
          <p>
            Email:{" "}
            <a href={`mailto:${BRAND.contactEmail}`}>
              <strong>{BRAND.contactEmail}</strong>
            </a>
          </p>
        ) : (
          <p>
            Operator contact email is configured via <code>NEXT_PUBLIC_CONTACT_EMAIL</code> prior to
            public launch. In the meantime, you can reach {BRAND.authorName} via{" "}
            <a href="https://dhirajnavghare.com" target="_blank" rel="noopener noreferrer">
              dhirajnavghare.com
            </a>
            .
          </p>
        )}
      </div>
    </div>
  );
}
