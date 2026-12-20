import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "Privacy Policy | Dhiraj.blog",
  description:
    "How Dhiraj.blog respects reader privacy with cookie-free, privacy-conscious analytics and minimal data collection.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">Privacy Policy</h1>
      <div className="editorial-prose mt-6">
        <p>
          Dhiraj.blog is built to minimize data collection. Public readers do not need an account,
          and we do not place third-party advertising trackers or cross-site tracking cookies.
        </p>
        <h2>Analytics & Consent Signals</h2>
        <p>
          We record aggregate, cookie-free engagement events (article views, companion tool clicks,
          category views, and anonymized search queries) to understand which guides help readers. We
          do not store IP addresses, names, or device fingerprints in analytics records, and we
          automatically skip tracking when your browser sends Do Not Track (<code>DNT: 1</code>) or
          Global Privacy Control (<code>GPC</code>).
        </p>
        <h2>Data Retention</h2>
        <p>
          Aggregate analytics records are automatically pruned according to our retention setting
          (default: 180 days). Administrative session cookies are set strictly for authenticated
          editors using the private dashboard.
        </p>
      </div>
    </div>
  );
}
