import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";
import { slugify } from "@/lib/utils";
import { CodeBlock } from "./CodeBlock";

function flattenText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return flattenText((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

/**
 * 100% XSS-safe editorial Markdown renderer using React elements (never dangerouslySetInnerHTML).
 */
export function MarkdownArticle({ content, bare = false }: { content: string; bare?: boolean }) {
  const inner = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: ({ children }) => {
          const id = slugify(flattenText(children));
          return <h2 id={id}>{children}</h2>;
        },
        h3: ({ children }) => {
          const id = slugify(flattenText(children));
          return <h3 id={id}>{children}</h3>;
        },
        a: ({ href, children }) => {
          const raw = (href ?? "").trim();
          const isSafeRelative =
            (raw.startsWith("/") && !raw.startsWith("//") && !/[\r\n\0\\]/.test(raw)) ||
            raw.startsWith("#");
          let isSafeExternal = false;
          if (!isSafeRelative && raw) {
            try {
              const u = new URL(raw);
              isSafeExternal = u.protocol === "https:" || u.protocol === "http:";
            } catch {
              isSafeExternal = false;
            }
          }
          const safeHref = isSafeRelative || isSafeExternal ? raw : "#";
          return (
            <a
              href={safeHref}
              target={isSafeExternal ? "_blank" : undefined}
              rel={isSafeExternal ? "noopener noreferrer" : undefined}
            >
              {children}
            </a>
          );
        },
        pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
        table: ({ children }) => (
          <div className="overflow-x-auto">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
  return bare ? inner : <div className="editorial-prose">{inner}</div>;
}
