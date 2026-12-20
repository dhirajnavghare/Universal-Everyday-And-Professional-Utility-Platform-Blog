import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { buildSiteMetadata } from "@/lib/seo/metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata = buildSiteMetadata({
  title: "About | Dhiraj.blog",
  description:
    "Learn how Dhiraj.blog and Dhiraj.app work together as an independent educational and utility ecosystem.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <h1 className="font-editorial text-4xl font-bold text-[var(--fg)]">About Dhiraj.blog</h1>
      <div className="editorial-prose mt-6">
        <p>
          <strong>Dhiraj.blog — Simple Digital Life</strong> is the educational companion to{" "}
          <a href={BRAND.appUrl} target="_blank" rel="noopener noreferrer">
            Dhiraj.app
          </a>
          . Our philosophy is simple:
        </p>
        <blockquote>
          <p>
            <strong>Dhiraj.app</strong> = Do Something. <br />
            <strong>Dhiraj.blog</strong> = Learn Something.
          </p>
        </blockquote>
        <h2>Why This Exists</h2>
        <p>
          Online tools are most helpful when you understand the reasoning behind the numbers or file
          formats they produce. Instead of publishing clickbait news or repetitive SEO filler,
          Dhiraj.blog focuses on calm, durable, original explanations for Indian internet users,
          students, professionals, developers, small business owners, and families — with Marathi
          and Hindi digital guides expanding in dedicated phases.
        </p>
        <h2>How We Verify Content</h2>
        <ul>
          <li>
            Tool references come strictly from Dhiraj.app’s verified machine-readable catalogue.
          </li>
          <li>
            Worked math examples (EMI, interest, percentages, dates, GPA) are checked
            programmatically.
          </li>
          <li>
            Code and format examples (JSON, XML, Base64, UUID, Regex) are validated before
            publication.
          </li>
          <li>AI-assisted drafts are always gated behind human editorial approval.</li>
        </ul>
        <p>
          Read our full standards on the{" "}
          <Link href="/editorial-policy">Editorial & Copyright Policy</Link> page.
        </p>
      </div>
    </div>
  );
}
