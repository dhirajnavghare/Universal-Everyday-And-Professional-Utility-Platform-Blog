import type { SeedGuide } from "../types";

export const DEVELOPER_TOOL_GUIDES: SeedGuide[] = [
  {
    slug: "yaml-formatter-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "YAML Formatter & Validator Guide: Indentation Rules and JSON Conversion",
    seoTitle: "YAML Formatter Guide: Indentation & Validation | Dhiraj.blog",
    metaDescription:
      "Validate and format YAML configuration files safely in your browser, avoid tab-vs-space errors, and convert YAML cleanly into JSON.",
    excerpt:
      "Catch subtle indentation bugs, ambiguous booleans, and invalid colons in CI/CD and Kubernetes YAML files before deploying.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "yaml-formatter",
    toolSlugs: ["yaml-formatter", "json-formatter", "xml-formatter"],
    tags: ["YAML", "JSON", "DevOps", "Configuration"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "json-vs-xml"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "json",
        label: "Equivalent JSON output of YAML example",
        input: '{"service":"dhiraj-blog","port":3000,"tls":true,"tags":["guides","tools"]}',
        shouldBeValid: true,
      },
    ],
    faqs: [
      {
        question: "Why does YAML forbid tab characters for indentation?",
        answer:
          "Different editors display tabs at 2, 4, or 8 spaces, which silently breaks nested hierarchy. The YAML 1.2.2 specification requires spaces exclusively for indentation.",
      },
      {
        question: "Are JSON documents valid YAML?",
        answer:
          "Yes — YAML 1.2 is a strict superset of JSON, meaning valid JSON parses cleanly under a YAML 1.2 parser.",
      },
      {
        question: "Is it safe to paste config files into an online formatter?",
        answer:
          "Format locally in your browser — and still redact passwords, API keys, and tokens before pasting config files anywhere.",
      },
    ],
    contentMarkdown: `## Introduction

YAML powers GitHub Actions workflows, Kubernetes manifests, Docker Compose files, and modern app configuration because humans read indentation far more comfortably than deeply nested braces. Yet one stray tab or unquoted colon breaks an entire deployment pipeline.

The [YAML Formatter & Validator on Dhiraj.app](https://dhiraj.app/tools/yaml-formatter) validates, reformats, and converts YAML configuration into JSON locally inside your browser.

## Core YAML Syntax Rules (YAML 1.2.2)

Per the [YAML 1.2.2 specification](https://yaml.org/spec/1.2.2/):

- **Spaces only:** Never indent with tabs; pick a consistent 2-space indent across the entire file.
- **Space after colons:** \`port: 3000\` is a key-value pair; \`port:3000\` is treated as a plain string.
- **Lists use leading dashes:** \`- guides\` creates array items.
- **Quote tricky strings:** Values containing colons, hashes, leading zeros, or words like \`yes\`, \`no\`, or \`on\` (which older YAML 1.1 parsers coerce to booleans) should always be wrapped in quotes.

## Side-by-Side Example

\`\`\`yaml
service: dhiraj-blog
port: 3000
tls: true
tags:
  - guides
  - tools
\`\`\`

Converted to equivalent JSON:

\`\`\`json
{"service":"dhiraj-blog","port":3000,"tls":true,"tags":["guides","tools"]}
\`\`\`

## How to Use the Dhiraj.app YAML Formatter

1. Open [YAML Formatter & Validator](https://dhiraj.app/tools/yaml-formatter).
2. Paste your YAML snippet (always redact live secrets first).
3. Inspect any syntax or indentation error line immediately.
4. Copy the cleanly formatted YAML or its converted JSON output straight into your tooling.

## Common Mistakes

- **Mixing 2-space and 4-space nesting in the same block.**
- **Leaving Norway country code \`NO\` unquoted** in YAML 1.1 tools (parsed as \`false\`).
- **Forgetting that duplicate keys silently overwrite** earlier entries in many parsers.

## Practical Debugging Workflows

Engineers often format CI workflow files, OpenAPI specs, and Kubernetes deployments locally before pushing a commit just to catch subtle indentation bugs on pull requests. Converting tricky nested YAML blocks temporarily to JSON also makes it crystal clear whether a value parsed as a string, integer, boolean, or nested array instead of guessing visually.

## Conclusion

Clean indentation and strict quoting eliminate hours of CI/CD trial-and-error. Validate configs locally before pushing with the [YAML Formatter & Validator](https://dhiraj.app/tools/yaml-formatter).`,
  },
  {
    slug: "html-formatter-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "HTML Formatter Guide: Clean Indentation, Semantics, and Readable Markup",
    seoTitle: "HTML Formatter Guide: Clean & Indent Markup | Dhiraj.blog",
    metaDescription:
      "Beautify and indent messy or minified HTML markup locally in your browser with configurable spacing to spot unclosed tags and nesting bugs faster.",
    excerpt:
      "Untangle minified email templates and copied snippets into readable, properly nested semantic HTML right inside your browser.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "html-formatter",
    toolSlugs: ["html-formatter", "css-formatter", "javascript-formatter"],
    tags: ["HTML", "Frontend", "Formatting", "Web Development"],
    isHighImpact: false,
    furtherReadingSlugs: ["css-formatter-guide", "javascript-formatter-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Does indenting HTML change how a browser renders the page?",
        answer:
          "Usually no, because HTML collapses consecutive whitespace outside <pre>, <code>, and CSS white-space: pre blocks. However, spaces between inline elements (like links or spans) can add subtle gaps.",
      },
      {
        question: "What are void elements in HTML?",
        answer:
          "Void elements such as <br>, <hr>, <img>, <input>, <meta>, and <link> cannot have child nodes or closing tags in HTML5.",
      },
      {
        question: "Why should I format minified HTML while debugging?",
        answer:
          "Flattened single-line HTML hides missing closing tags and broken nesting; indented lines expose mismatched parent/child pairs at a glance.",
      },
    ],
    contentMarkdown: `## Introduction

Inspecting a minified email template, third-party embed, or CMS output stuffed onto one giant line makes debugging layout bugs painful. One missing \`</div>\` can collapse an entire sidebar.

The [HTML Formatter on Dhiraj.app](https://dhiraj.app/tools/html-formatter) neatly indents HTML markup locally in your browser with configurable spacing and zero server uploads.

## Before and After Formatting

Minified markup:

\`\`\`html
<article class="card"><h2>Guide Title</h2><p>Read more <a href="/guides">here</a>.</p></article>
\`\`\`

Formatted with 2-space indentation:

\`\`\`html
<article class="card">
  <h2>Guide Title</h2>
  <p>Read more <a href="/guides">here</a>.</p>
</article>
\`\`\`

## How to Use the Dhiraj.app HTML Formatter

1. Open [HTML Formatter](https://dhiraj.app/tools/html-formatter).
2. Paste your raw or minified HTML snippet.
3. Choose your preferred indentation width (commonly 2 or 4 spaces).
4. Copy the clean, indented output back into your editor, template, or code review.

## Common Mistakes

- **Wrapping block elements inside \`<p>\`:** Browsers silently auto-close \`<p>\` before a \`<div>\`, causing unexpected layout shifts.
- **Formatting inside \`<pre>\` carelessly:** Adding leading whitespace inside preformatted blocks changes visible output!
- **Heading levels skip randomly:** Reserve H1 for the document title and step through H2 and H3 sequentially.

## Tips for Email Templates & Embedded Snippets

HTML emails rely heavily on nested table layouts and inline styles because mail clients strip modern CSS grid rules. Pretty-printing an email snippet locally lets you verify closing tags, table cells, and responsive width attributes safely before sending test campaigns.

## Real-World Accessibility Check

While scanning the indented tree, confirm every form input carries a matching label, interactive controls use native button or link tags, and heading ranks step logically without jumping randomly from H1 to H4. Clean structure improves keyboard navigation, screen-reader announcements, and search-engine comprehension simultaneously. Use semantic landmarks such as header, main, nav, article, and footer so assistive tools skip repeated menus reliably, and verify descriptive alt text on every informative image while keeping decorative icons hidden from screen readers.

## Conclusion

Readable HTML reveals structural bugs in seconds. Clean up messy templates safely inside your browser using the [HTML Formatter](https://dhiraj.app/tools/html-formatter).`,
  },
  {
    slug: "css-formatter-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "CSS Formatter Guide: Beautify Stylesheets and Debug Specificity Cleanly",
    seoTitle: "CSS Formatter Guide: Clean & Indent Styles | Dhiraj.blog",
    metaDescription:
      "Beautify and neatly indent minified or messy CSS stylesheets directly in your browser so selectors, media queries, and braces are effortless to read.",
    excerpt:
      "Expand one-line production CSS bundles back into readable rule blocks to diagnose cascade overrides, typos, and unclosed braces fast.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "css-formatter",
    toolSlugs: ["css-formatter", "html-formatter", "color-picker"],
    tags: ["CSS", "Stylesheets", "Frontend", "Web Development"],
    isHighImpact: false,
    furtherReadingSlugs: ["html-formatter-guide", "color-picker-wcag-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why is CSS minified in production websites?",
        answer:
          "Removing whitespace, line breaks, and comments shrinks byte transfer size for faster page loads, while developers edit clean formatted source files.",
      },
      {
        question: "Does formatting CSS fix cascade or specificity issues?",
        answer:
          "It does not alter rule priority, yet readable indentation makes duplicate selectors, media-query nesting, and stray !important flags immediately visible.",
      },
      {
        question: "Can formatting break a missing semicolon?",
        answer:
          "No — always verify missing semicolons and unclosed braces in your editor or DevTools after formatting.",
      },
    ],
    contentMarkdown: `## Introduction

Production CSS files are routinely compressed into one massive line to save kilobytes. That works great for browsers and terribly for humans trying to trace why a button lost its padding or where a \`@media\` block forgot a closing brace.

The [CSS Formatter on Dhiraj.app](https://dhiraj.app/tools/css-formatter) beautifies and indents CSS stylesheets right inside your browser without uploading code anywhere.

## Before and After Example

\`\`\`css
.card{display:flex;gap:1rem;padding:16px;border:1px solid #e5e7eb}.card:hover{border-color:#111827}
\`\`\`

Formatted cleanly:

\`\`\`css
.card {
  display: flex;
  gap: 1rem;
  padding: 16px;
  border: 1px solid #e5e7eb;
}

.card:hover {
  border-color: #111827;
}
\`\`\`

## How to Use the Dhiraj.app CSS Formatter

1. Open [CSS Formatter](https://dhiraj.app/tools/css-formatter).
2. Paste raw, copied, or minified stylesheet rules.
3. Inspect the cleanly indented selectors, declarations, and nested media blocks.
4. Copy the beautified CSS into your project or DevTools scratchpad.

## Common Mistakes

- **Overlooking shorthand overrides:** Putting \`margin-top: 8px\` *before* \`margin: 0\` silently resets the top margin to zero.
- **Unclosed braces inside \`@media\` queries:** Every rule below the broken block stops applying as intended.
- **Shipping unminified debug CSS directly to production:** Re-run your build minifier after debugging.

## Debugging Layout Overrides Faster

When an element refuses to respond to a new margin, grid track, or color rule, paste the relevant stylesheet snippet into a clean formatter so duplicate selectors, media-query breakpoints, and specificity chains jump out visually. Formatting vendor CSS bundles side by side also makes checking responsive breakpoints for mobile, tablet, and desktop widths far easier.

## Maintainability Habit for Design Systems

Group custom properties (color tokens, spacing scale, typography sizes) at the top of the file inside a readable root block. Consistent spacing between rule sets cuts code-review friction and prevents accidental edits inside deeply nested media queries or dark-mode overrides. Keeping declarations ordered consistently — layout, box model, typography, colors — makes scanning unfamiliar stylesheets noticeably faster on legacy projects.

## Browser DevTools Pairing Tip

After formatting a rule block cleanly, inspect computed values inside Chrome or Firefox DevTools to confirm whether inheritance, cascade order, or container width actually caused the visual quirk before editing production files.

## Conclusion

Readable stylesheets shorten layout debugging dramatically. Format messy snippets instantaneously inside the [CSS Formatter](https://dhiraj.app/tools/css-formatter).`,
  },
  {
    slug: "javascript-formatter-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "JavaScript Formatter Guide: Indent Snippets Privately in Your Browser",
    seoTitle: "JavaScript Formatter Guide: Zero-Upload Beautifier | Dhiraj.blog",
    metaDescription:
      "Format and indent JavaScript snippets locally in your browser with zero code upload to inspect minified payloads, braces, and callback nesting cleanly.",
    excerpt:
      "Untangle compact one-line JS snippets safely offline — never paste proprietary business logic into remote servers.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "javascript-formatter",
    toolSlugs: ["javascript-formatter", "json-formatter", "regex-tester"],
    tags: ["JavaScript", "Formatting", "Debugging", "Web Development"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "regular-expressions-explained"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Is a formatter the same as a linter or minifier?",
        answer:
          "No. A formatter adjusts whitespace and indentation only. A linter flags logic or style bugs, and a minifier removes whitespace and renames variables for production bundles.",
      },
      {
        question: "Does formatting execute my JavaScript code?",
        answer: "No — formatting works purely on text/tokens and never executes the pasted script.",
      },
      {
        question: "Can it recover original variable names from minified bundles?",
        answer:
          "No. Original identifier names are removed during minification; use source maps during authorized debugging instead.",
      },
    ],
    contentMarkdown: `## Introduction

Whether you are inspecting a pasted webhook handler, reading an inline configuration script, or untangling a copied snippet from chat, consistent indentation turns wall-of-text braces into readable control flow.

The [JavaScript Formatter on Dhiraj.app](https://dhiraj.app/tools/javascript-formatter) formats and indents JavaScript locally inside your browser — zero code upload, zero execution.

## Example Before and After

\`\`\`js
function sum(items){return items.reduce((acc,n)=>acc+n,0);}
\`\`\`

Formatted cleanly:

\`\`\`js
function sum(items) {
  return items.reduce((acc, n) => acc + n, 0);
}
\`\`\`

## How to Use the Dhiraj.app JavaScript Formatter

1. Open [JavaScript Formatter](https://dhiraj.app/tools/javascript-formatter).
2. Paste your JavaScript snippet (always strip private keys or tokens first).
3. Review the indented functions, conditionals, and object literals.
4. Copy the clean snippet into your IDE, pull request, or documentation note.

## Common Mistakes

- **Pasting credentials in inline scripts:** Even with local browser tools, get into the habit of redacting real tokens before copying code around.
- **Confusing JSON and JavaScript objects:** JS objects allow unquoted keys, trailing commas, and single quotes — strict JSON rejects all three.
- **Expecting a formatter to fix runtime errors:** Indentation reveals structural mismatches quickly, yet you still need tests and a linter to catch logic bugs.

## Common Everyday Uses for Zero-Upload Formatting

Developers reach for browser-local JavaScript formatting when auditing pasted webhook snippets, inspecting inline analytics scripts from legacy pages, reviewing copied documentation samples, or untangling callback chains from error reports. Because processing happens purely inside your browser tab without transmitting source code across the network, internal function logic stays private on your machine.

## Pairing Formatting with Code Review

After indenting a snippet, check brace symmetry, early returns, error-handling branches, and unhandled promise chains before dropping the logic into production repositories. Readable structure exposes overly nested conditionals that benefit from clean helper functions or guard clauses, helping reviewers spot subtle edge-case bugs faster.

## Conclusion

Formatting is the fastest sanity check for messy code snippets. Beautify JavaScript cleanly and privately with [JavaScript Formatter](https://dhiraj.app/tools/javascript-formatter).`,
  },
  {
    slug: "sql-formatter-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "SQL Formatter Guide: Readable Queries for PostgreSQL, MySQL & SQLite",
    seoTitle: "SQL Formatter Guide: Clean Database Queries | Dhiraj.blog",
    metaDescription:
      "Format complex SQL queries cleanly across Standard SQL, PostgreSQL, MySQL, and SQLite to spot JOIN bugs, missing WHERE filters, and subqueries fast.",
    excerpt:
      "Turn dense single-line application logs into structured, scannable SQL queries across PostgreSQL, MySQL, SQLite, and Standard SQL.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "sql-formatter",
    toolSlugs: ["sql-formatter", "csv-to-json-converter", "text-diff-tool"],
    tags: ["SQL", "PostgreSQL", "MySQL", "SQLite"],
    isHighImpact: false,
    furtherReadingSlugs: ["csv-to-json-guide", "text-diff-tool-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why format SQL before running UPDATE or DELETE statements?",
        answer:
          "Clear line breaks make missing WHERE clauses, accidental CROSS JOINs, and mis-parenthesized AND/OR precedence immediately obvious before executing against live data.",
      },
      {
        question: "Which SQL dialects differ in quoting rules?",
        answer:
          "MySQL uses backticks for identifiers, PostgreSQL and SQLite/Standard SQL use double quotes, and single quotes wrap string literals everywhere.",
      },
      {
        question: "Does formatting optimize query execution speed?",
        answer:
          "No — databases ignore whitespace when planning execution. Use EXPLAIN / EXPLAIN ANALYZE and proper indexes for performance.",
      },
    ],
    contentMarkdown: `## Introduction

Application logs and ORM debuggers routinely dump massive 400-character SQL statements on a single line. Reading nested \`JOIN\`s, \`CASE\` expressions, and \`AND / OR\` filters horizontally invites mistakes — including the dreaded \`OR\` precedence bug that exposes wrong rows.

The [SQL Formatter on Dhiraj.app](https://dhiraj.app/tools/sql-formatter) formats queries cleanly across **Standard SQL, PostgreSQL, MySQL, and SQLite** directly in your browser.

## Before and After Example

\`\`\`sql
select u.id,u.name,count(o.id) as orders from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name order by orders desc limit 10;
\`\`\`

Formatted cleanly:

\`\`\`sql
SELECT
  u.id,
  u.name,
  COUNT(o.id) AS orders
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  u.active = 1
GROUP BY
  u.id,
  u.name
ORDER BY
  orders DESC
LIMIT 10;
\`\`\`

## How to Use the Dhiraj.app SQL Formatter

1. Open [SQL Formatter](https://dhiraj.app/tools/sql-formatter).
2. Choose your dialect (**Standard SQL, PostgreSQL, MySQL, or SQLite**).
3. Paste your raw query (remove any literal customer emails or tokens from logs first).
4. Review clauses cleanly aligned vertically before sharing in a PR or running safely.

## Common Mistakes

- **Mixing \`AND\` and \`OR\` without parentheses:** \`AND\` binds tighter than \`OR\` — wrap \`OR\` branches explicitly.
- **Putting \`WHERE\` filters on a \`LEFT JOIN\` right-hand table:** That silently converts the outer join into an inner join; move optional filters into \`ON\`.
- **Concatenating user inputs into SQL strings:** Always use parameterized queries to prevent SQL injection.

## Dialect Differences Worth Double-Checking

Every SQL engine carries subtle syntax quirks: MySQL wraps identifiers in backticks and uses \`LIMIT\` alongside \`AUTO_INCREMENT\`, PostgreSQL uses double quotes and rich CTE/JSON operators, while SQLite favors lightweight dynamic typing. Choosing the matching dialect mode inside the formatter keeps vendor-specific clauses cleanly aligned rather than awkwardly wrapped.

## Production Safety Checklist Before Running Queries

Whenever running an \`UPDATE\` or \`DELETE\` against a real database, format the statement first, read the \`WHERE\` clause line by line, run a matching \`SELECT COUNT(*)\` preview beforehand, and wrap destructive migrations inside a transaction when your engine supports rollback safety. Confirm that joins cannot multiply rows unexpectedly, that column aliases remain unambiguous across reports, and that parameter placeholders bind user input safely.

## Conclusion

Well-formatted SQL prevents costly data bugs and speeds up code reviews dramatically. Clean up queries across dialects in seconds with the [SQL Formatter](https://dhiraj.app/tools/sql-formatter).`,
  },
  {
    slug: "markdown-editor-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Markdown Editor Guide: Syntax Basics, Live Preview, and .md Export",
    seoTitle: "Markdown Editor Guide: Syntax & Live Preview | Dhiraj.blog",
    metaDescription:
      "Write structured documentation, README files, and notes with Markdown syntax, live sanitized HTML preview, word count, and one-click .md export.",
    excerpt:
      "Master headings, tables, links, lists, and code blocks in five minutes using a fast, distraction-free browser Markdown editor.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "markdown-editor",
    toolSlugs: ["markdown-editor", "word-counter", "html-formatter"],
    tags: ["Markdown", "Documentation", "Writing", "Developer Tools"],
    isHighImpact: false,
    furtherReadingSlugs: ["word-counter-guide", "html-formatter-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "What does 'sanitized HTML preview' mean?",
        answer:
          "Raw dangerous tags like <script> or inline event handlers are stripped during preview rendering so pasting untrusted Markdown cannot execute scripts in your browser.",
      },
      {
        question: "Why do developers prefer Markdown over Word documents?",
        answer:
          "Markdown is plain UTF-8 text: tiny, portable, diff-friendly in Git, immune to vendor lock-in, and renders effortlessly into HTML or PDF.",
      },
      {
        question: "Can I download my work as a .md file?",
        answer:
          "Yes — the Dhiraj.app Markdown Editor includes word count and direct .md export right inside your browser.",
      },
    ],
    contentMarkdown: `## Introduction

Markdown lets you format clean headings, bold text, links, checklists, tables, and code fences without taking your fingers off the keyboard. It is the standard language behind GitHub READMEs, technical docs, release notes, and static blogs.

The [Markdown Editor & Preview on Dhiraj.app](https://dhiraj.app/tools/markdown-editor) gives you live sanitized HTML preview, word count, and \`.md\` export directly in your browser.

## Essential Markdown Cheat Sheet

| Element | Syntax |
| --- | --- |
| Heading | \`# H1\`, \`## H2\`, \`### H3\` |
| Bold / Italic | \`**bold**\`, \`*italic*\` |
| Link | \`[Dhiraj.app](https://dhiraj.app)\` |
| Inline Code | \`\` \`const x = 1\` \`\` |
| Code Block | Three backticks on the lines before and after your code (optional language label like \`js\`) |
| Bullet / Number List | \`- Item\` or \`1. Step\` |
| Quote | \`> Callout text\` |

## How to Use the Dhiraj.app Markdown Editor

1. Open [Markdown Editor & Preview](https://dhiraj.app/tools/markdown-editor).
2. Type Markdown on the editor pane and watch the live **sanitized HTML preview** update instantaneously.
3. Monitor live word count while tightening drafts for documentation or READMEs.
4. Click export when finished to save a portable \`.md\` file locally.

## Common Mistakes

- **Skipping blank lines before lists or code fences:** Always leave one empty line above tables and lists so parsers recognize them reliably.
- **Using H1 multiple times:** Reserve \`#\` for the document title and organize sections with \`##\` and \`###\`.
- **Hardcoding raw HTML inside Markdown:** Stick to standard syntax unless needed, since many platforms strip unsafe HTML tags.

## Practical Ways to Use Markdown Every Day

Markdown shines well beyond open-source software repositories. Writers draft blog posts without fighting bloated formatting toolbars, students summarize lecture notes with crisp tables and bulleted recaps, and product teams store meeting decisions, specs, and onboarding runbooks directly in version control so every edit leaves a readable history.

## Keeping Documents Portable Long Term

Store images in a predictable subfolder using relative paths, write clear descriptive link text instead of raw "click here" labels, avoid proprietary vendor extensions unless your publishing pipeline supports them, and keep filenames lowercase kebab-case. Exporting your clean \`.md\` copy locally gives you a durable plain-text archive readable decades from now in any editor.

## Conclusion

Plain-text Markdown lasts decades and travels cleanly across every tool you use. Draft your next README, study note, or article inside the [Markdown Editor & Preview](https://dhiraj.app/tools/markdown-editor).`,
  },
  {
    slug: "url-encoding-explained",
    routePrefix: "technology",
    guideKind: "tool",
    title: "URL Encoding Explained: Percent-Encoding Spaces, Symbols & Query Params",
    seoTitle: "URL Encoder & Decoder Guide (RFC 3986) | Dhiraj.blog",
    metaDescription:
      "Learn why spaces become %20 (or + in forms), how RFC 3986 percent-encoding protects query parameters, and when to encode a value vs a full URL.",
    excerpt:
      "Prevent broken links, dropped ampersands, and mangled Unicode filenames by understanding exactly how URL percent-encoding works.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "url-encoder-decoder",
    toolSlugs: ["url-encoder-decoder", "base64-encoder-decoder", "qr-code-generator"],
    tags: ["URL Encoding", "HTTP", "RFC 3986", "APIs"],
    isHighImpact: false,
    furtherReadingSlugs: ["base64-explained", "http-status-codes-and-rest-api-basics"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why does a space become %20 in some URLs and + in others?",
        answer:
          "RFC 3986 URI encoding converts spaces to %20 (matching encodeURIComponent in JavaScript). HTML form submissions (application/x-www-form-urlencoded) historically encode spaces as +.",
      },
      {
        question: "What is the difference between encodeURI and encodeURIComponent?",
        answer:
          "encodeURI leaves URL delimiters like :, /, ?, &, and = intact so it suits full URLs. encodeURIComponent encodes those delimiters too, making it safe for individual query parameter values.",
      },
      {
        question: "Does URL encoding hide sensitive data?",
        answer:
          "No. Percent-encoding is completely reversible text formatting — never place secrets, passwords, or private tokens in query strings.",
      },
    ],
    contentMarkdown: `## Introduction

Characters like \`&\`, \`=\`, \`?\`, \`#\`, spaces, and Devanagari/emoji glyphs carry special meaning inside URLs or fall outside strict ASCII. Dropping \`"dev & writer"\` directly into a query string splits the parameter in half at the ampersand!

The [URL Encoder & Decoder on Dhiraj.app](https://dhiraj.app/tools/url-encoder-decoder) percent-encodes and decodes URLs and query parameters accurately inside your browser.

## How RFC 3986 Percent-Encoding Works

Per [RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986), unreserved safe characters (\`A–Z\`, \`a–z\`, \`0–9\`, \`-\`, \`_\`, \`.\`, \`~\`) remain unchanged. Every other byte turns into \`%\` followed by two uppercase hexadecimal digits:

- Space (\`0x20\`) → \`%20\`
- \`&\` → \`%26\`
- \`=\` → \`%3D\`
- \`/\` → \`%2F\`

### Real Example

Encoding the parameter string \`name=Dhiraj Navghare&role=dev & writer\`:

\`name%3DDhiraj%20Navghare%26role%3Ddev%20%26%20writer\`

Now the embedded \`&\` cannot accidentally start a brand-new query parameter.

## How to Use the Dhiraj.app URL Encoder & Decoder

1. Open [URL Encoder & Decoder](https://dhiraj.app/tools/url-encoder-decoder).
2. Paste raw text, a single parameter value, or a full encoded link.
3. Toggle **Encode** or **Decode** to translate cleanly without mangling UTF-8 characters.
4. Copy the verified result into your API request, webhook URL, or HTML link.

## Common Mistakes

- **Double-encoding:** Encoding \`%20\` a second time turns it into \`%2520\`, breaking redirects and searches.
- **Encoding the entire URL with \`encodeURIComponent\`:** That escapes \`https://\` into \`https%3A%2F%2F\`, producing an unusable link. Encode only query *values* individually.
- **Assuming encoded means secret:** URLs appear in browser history, referer headers, and server access logs.

## Real-World API & Link Scenarios

Percent-encoding matters whenever building OAuth redirect URLs, passing filter expressions with spaces or ampersands into REST endpoints, generating pre-filled email mailto links, or embedding Unicode words (such as Marathi or Hindi search queries) safely across legacy servers and browsers. Testing encoded query strings before deploying prevents silent truncation bugs where servers drop half a parameter right after the first stray \`&\` or \`#\`.

## Conclusion

Clean percent-encoding keeps links, redirects, and API parameters predictable across browsers and languages. Test tricky query strings anytime with the [URL Encoder & Decoder](https://dhiraj.app/tools/url-encoder-decoder).`,
  },
  {
    slug: "hash-generator-explained",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Hash Generator Guide: SHA-1, SHA-256, SHA-384 & SHA-512 Checksums",
    seoTitle: "Hash Generator Guide: SHA-256 & Web Crypto | Dhiraj.blog",
    metaDescription:
      "Learn how cryptographic hashes work, why SHA-256 verifies file integrity via the avalanche effect, and generate SHA-1/256/384/512 hashes locally via Web Crypto.",
    excerpt:
      "Verify downloaded files, understand one-way digests versus encryption, and know why SHA-256 stays the standard while SHA-1 is legacy.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "hash-generator",
    toolSlugs: ["hash-generator", "base64-encoder-decoder", "uuid-generator"],
    tags: ["Hashing", "SHA-256", "Web Crypto", "Integrity"],
    isHighImpact: false,
    furtherReadingSlugs: ["digital-privacy-basics", "base64-explained"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Which algorithms does the Dhiraj.app Hash Generator support?",
        answer:
          "It uses your browser's built-in Web Crypto API (SubtleCrypto.digest), supporting SHA-1, SHA-256, SHA-384, and SHA-512 locally without sending inputs to any server.",
      },
      {
        question: "Can you reverse or 'decrypt' a SHA-256 hash?",
        answer:
          "No. Cryptographic hash functions are mathematically one-way digests, not encryption. You can only compare a newly computed hash against an expected hash.",
      },
      {
        question: "Why should I not use bare SHA-256 to store user passwords?",
        answer:
          "SHA-256 is intentionally very fast, allowing attackers to test billions of guesses per second. Passwords require slow, salted memory-hard algorithms such as Argon2id, scrypt, or bcrypt.",
      },
    ],
    contentMarkdown: `## Introduction

A **cryptographic hash function** converts any input text or file into a fixed-length fingerprint ("digest"). Change even a single letter or comma in the input, and the resulting digest changes completely — a property called the **avalanche effect**.

The [Hash Generator on Dhiraj.app](https://dhiraj.app/tools/hash-generator) computes **SHA-1, SHA-256, SHA-384, and SHA-512** digests directly inside your browser using the standard [Web Crypto API (\`SubtleCrypto.digest\`)](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest) — nothing leaves your device.

## Verified SHA-256 Avalanche Example

Standardized in [NIST FIPS 180-4](https://csrc.nist.gov/pubs/fips/180-4/upd1/final), watch how changing one lowercase letter to uppercase transforms the entire 64-character hex string:

| Input | Algorithm | Output Hex Digest |
| --- | --- | --- |
| \`hello\` | SHA-256 | \`2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824\` |
| \`Hello\` | SHA-256 | \`185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969\` |
| \`hello\` | SHA-1 (legacy) | \`aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d\` |

Note the bit lengths: **SHA-1** outputs 160 bits (40 hex chars, considered deprecated for collision security), **SHA-256** outputs 256 bits (64 hex chars), **SHA-384** outputs 384 bits (96 hex chars), and **SHA-512** outputs 512 bits (128 hex chars).

## How to Use the Dhiraj.app Hash Generator

1. Open [Hash Generator](https://dhiraj.app/tools/hash-generator).
2. Enter or paste your input string locally.
3. Read the simultaneously generated **SHA-1, SHA-256, SHA-384, and SHA-512** hex digests.
4. Copy the required checksum — prefer **SHA-256** or **SHA-512** for modern integrity checks.

## Common Mistakes

- **Confusing hashing with encoding (Base64) or encryption:** Base64 reverses trivially; encryption reverses with a key; hashing never reverses.
- **Relying on SHA-1 for security signatures:** Use SHA-256 or stronger for tamper-resistance and integrity verification.
- **Using fast SHA hashes directly for password databases:** Always use salted Argon2id or scrypt for credentials.

## Integrity Checking in Practice

After downloading a software installer, backup archive, or dataset, compare the published SHA-256 checksum against the digest computed locally to confirm zero transmission corruption or tampering occurred.

## Conclusion

Cryptographic digests verify integrity cleanly and instantaneously. Compute SHA-256 and SHA-512 locally in your browser with the [Hash Generator](https://dhiraj.app/tools/hash-generator), and pair it with [Digital Privacy Basics](/technology/digital-privacy-basics) for broader online hygiene.`,
  },
  {
    slug: "cron-expression-builder-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Cron Expression Builder Guide: Read & Write 5-Field Schedules Easily",
    seoTitle: "Cron Expression Builder: 5-Field Syntax Guide | Dhiraj.blog",
    metaDescription:
      "Learn how 5-field cron schedules work (minute, hour, day, month, weekday), master *, /, -, and , operators, and avoid UTC/DST scheduling surprises.",
    excerpt:
      "Translate cryptic strings like 0 3 * * 1 into plain English schedules before deploying backup jobs, newsletters, or maintenance scripts.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "cron-expression-builder",
    toolSlugs: ["cron-expression-builder", "unix-timestamp-converter", "timezone-converter"],
    tags: ["Cron", "Automation", "Linux", "Scheduling"],
    isHighImpact: false,
    furtherReadingSlugs: ["unix-timestamp-guide", "timezone-converter-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "What do the five fields in a standard cron expression mean?",
        answer:
          "From left to right: Minute (0–59), Hour (0–23), Day of Month (1–31), Month (1–12), and Day of Week (0–6 or 0–7, where 0 and 7 represent Sunday).",
      },
      {
        question: "What does '0 3 * * 1' run?",
        answer: "At 03:00 (3:00 AM) every Monday — ideal for weekly reports or security audits.",
      },
      {
        question: "What time zone do cron jobs usually use?",
        answer:
          "Most cloud runners, GitHub Actions, and Linux servers default to UTC. Always verify the runner time zone so 03:00 doesn't trigger mid-business-day locally.",
      },
    ],
    contentMarkdown: `## Introduction

Scheduled tasks — nightly database backups, weekly digest emails, cache cleanups — almost everywhere rely on compact **5-field cron expressions**. They are famously concise and famously easy to misread (\`*/5\` vs \`5\`).

The [Cron Expression Builder on Dhiraj.app](https://dhiraj.app/tools/cron-expression-builder) builds and explains 5-field cron schedules in plain English with handy common presets.

## Anatomy of the Five Fields

\`\`\`text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6, Sun=0)
│ │ │ │ │
* * * * *
\`\`\`

## Common Cron Examples

| Expression | Plain English Meaning |
| --- | --- |
| \`0 * * * *\` | Top of every hour (\`:00\`) |
| \`*/15 * * * *\` | Every 15 minutes |
| \`0 9 * * 1-5\` | At 09:00 every weekday (Mon–Fri) |
| \`30 2 * * *\` | Daily at 02:30 (common backup slot) |
| \`0 3 * * 1\` | Every Monday at 03:00 |

Key operators: \`*\` (every value), \`,\` (list like \`1,15\`), \`-\` (range like \`1-5\`), and \`/\` (step interval like \`*/10\`).

## How to Use the Dhiraj.app Cron Expression Builder

1. Open [Cron Expression Builder](https://dhiraj.app/tools/cron-expression-builder).
2. Pick a preset or edit the five fields directly.
3. Confirm the plain-English summary matches your intended schedule.
4. Copy the verified expression into Hostinger Cron, Linux crontab, or CI workflows — checking UTC vs local time!

## Common Mistakes

- **Confusing \`5 * * * *\` with \`*/5 * * * *\`:** The first runs *once* per hour at minute 5; the second runs every 5 minutes.
- **Putting both Day-of-Month and Day-of-Week:** Classic Vixie cron treats those with an OR condition rather than AND. Test carefully!
- **Forgetting non-idempotent retries or DST skips:** Schedule sensitive jobs in UTC outside \`02:00–03:00\` local DST transitions.

## Practical Hosting & Reliability Tips

Before enabling any recurring job on Hostinger Cron, Linux crontab, or GitHub Actions, ensure the target script is **idempotent** — meaning if it accidentally runs twice or resumes after a timeout, it will not corrupt data or send duplicate emails. Always record execution timestamps and failure alerts so silent skipped runs never go unnoticed for weeks.

## Conclusion

Always translate cron syntax into plain English before saving it to production. Build and verify schedules safely with the [Cron Expression Builder](https://dhiraj.app/tools/cron-expression-builder).`,
  },
  {
    slug: "unix-timestamp-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Unix Timestamp Converter Guide: Epoch Seconds vs Milliseconds",
    seoTitle: "Unix Timestamp Guide: Seconds vs Milliseconds | Dhiraj.blog",
    metaDescription:
      "Convert Unix epoch seconds and milliseconds to readable UTC and local dates, understand the 1970 origin, and avoid 10-digit vs 13-digit bugs.",
    excerpt:
      "Decode raw API integers like 1735689600 immediately and prevent the classic bug of confusing seconds with milliseconds.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "unix-timestamp-converter",
    toolSlugs: ["unix-timestamp-converter", "timezone-converter", "json-formatter"],
    tags: ["Unix Timestamp", "Epoch", "UTC", "APIs"],
    isHighImpact: false,
    furtherReadingSlugs: ["timezone-converter-guide", "cron-expression-builder-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "What is the Unix Epoch?",
        answer:
          "1970-01-01T00:00:00Z (midnight UTC on 1 January 1970). Unix timestamps count elapsed seconds (or milliseconds) since that moment without time-zone offsets.",
      },
      {
        question: "How do I tell seconds from milliseconds at a glance?",
        answer:
          "Current Unix timestamps in seconds are 10 digits (around 1.7 billion). Timestamps in milliseconds are 13 digits (around 1.7 trillion, as returned by JavaScript Date.now()).",
      },
      {
        question: "Why is 2038 mentioned with Unix timestamps?",
        answer:
          "Signed 32-bit integers max out at 2,147,483,647 seconds (19 January 2038 at 03:14:07 UTC). Modern 64-bit systems store timestamps safely for billions of years.",
      },
    ],
    contentMarkdown: `## Introduction

APIs, JWT claims (\`exp\`, \`iat\`), database rows, and log lines store moments in time as single integers like \`1704067200\`. Those numbers are compact and time-zone agnostic, yet impossible for humans to read directly without conversion.

The [Unix Timestamp Converter on Dhiraj.app](https://dhiraj.app/tools/unix-timestamp-converter) converts epoch seconds or milliseconds into human-readable **UTC and local dates** (and vice versa).

## Verified Epoch Reference Examples

| Timestamp (Seconds) | Timestamp (Milliseconds) | Exact UTC ISO 8601 |
| --- | --- | --- |
| \`0\` | \`0\` | \`1970-01-01T00:00:00.000Z\` |
| \`1704067200\` | \`1704067200000\` | \`2024-01-01T00:00:00.000Z\` |
| \`1735689600\` | \`1735689600000\` | \`2025-01-01T00:00:00.000Z\` |

## How to Use the Dhiraj.app Unix Timestamp Converter

1. Open [Unix Timestamp Converter](https://dhiraj.app/tools/unix-timestamp-converter).
2. Paste an integer timestamp (10-digit seconds or 13-digit milliseconds) to inspect UTC and local wall time immediately.
3. Or select a human date-time to generate its exact epoch value for SQL queries, tests, or JWT expiry debugging.

## Common Mistakes

- **Mixing seconds and milliseconds:** Passing \`1735689600\` into \`new Date(val)\` in JavaScript places the date in **January 1970** because JS expects milliseconds!
- **Forgetting time-zone context when displaying dates:** \`1735689600\` is midnight UTC, which displays as \`05:30 AM IST\` in India and \`7:00 PM EST\` on 31 December 2024 in New York.
- **Using timestamps for pure birthdays:** Calendar dates without times belong as \`YYYY-MM-DD\` strings so time-zone shifts never move someone's birthday by a day.

## Practical Debugging Uses

Developers routinely convert epoch integers when verifying JWT \`exp\` expiration claims, checking Redis/cache TTL expiries, aligning webhook replay windows, and reconciling distributed server logs captured across UTC and regional IST/EST clocks. Always document in API schemas whether timestamp fields expect **seconds** or **milliseconds** to stop integration bugs before they ship.

## Negative Timestamps & Historical Dates

Dates earlier than 1 January 1970 appear as negative integers (for example, \`-86400\` equals \`1969-12-31T00:00:00Z\`). Modern 64-bit converters handle both historical negative values and far-future timestamps cleanly across UTC and local zones.

## Conclusion

Converting epoch integers accurately keeps API debugging and log analysis effortless. Bookmark [Unix Timestamp Converter](https://dhiraj.app/tools/unix-timestamp-converter) for quick UTC/local checks.`,
  },
  {
    slug: "color-picker-wcag-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Color Picker Guide: HEX, RGB, HSL & WCAG 2.2 Text Contrast Ratios",
    seoTitle: "Color Picker Guide: HEX/RGB/HSL & WCAG Contrast | Dhiraj.blog",
    metaDescription:
      "Convert HEX, RGB, and HSL colors accurately and verify accessible WCAG 2.2 text contrast ratios (4.5:1 normal, 3:1 large text) inside your browser.",
    excerpt:
      "Pick harmonious editorial colors and verify real contrast accessibility before shipping buttons, badges, or muted captions.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "color-picker",
    toolSlugs: ["color-picker", "css-formatter", "image-resizer"],
    tags: ["CSS Colors", "HEX", "RGB", "WCAG Accessibility"],
    isHighImpact: false,
    furtherReadingSlugs: ["css-formatter-guide", "html-formatter-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "What minimum contrast ratio does WCAG 2.2 AA require?",
        answer:
          "4.5:1 for normal body text and 3:1 for large text (at least 18pt / 24px regular, or 14pt / 18.67px bold) and essential UI borders/icons.",
      },
      {
        question: "When should I use HSL instead of HEX?",
        answer:
          "HSL (Hue, Saturation, Lightness) makes creating lighter hover states, dark themes, and tint scales intuitive by nudging lightness alone while holding hue constant.",
      },
      {
        question: "Does a color that looks readable on a bright desktop pass accessibility?",
        answer:
          "Not necessarily — glare, low-brightness phones, and color vision differences punish low-contrast grey text. Always verify mathematically.",
      },
    ],
    contentMarkdown: `## Introduction

Every design system translates the same color across three notations: **HEX** (\`#111827\`) for stylesheets and tokens, **RGB** (\`rgb(17, 24, 39)\`) for opacity and canvas APIs, and **HSL** for intuitive shade adjustments. Equally critical is checking whether text placed on top meets [WCAG 2.2 contrast requirements](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

The [Color Picker & Converter on Dhiraj.app](https://dhiraj.app/tools/color-picker) inspects HEX, RGB, and HSL simultaneously and calculates **WCAG text contrast ratios** right in your browser.

## Verified Contrast Ratio Examples (on \`#FFFFFF\`)

| Text Color | Contrast vs White | WCAG 2.2 AA Normal Text (4.5:1) |
| --- | --- | --- |
| \`#111827\` (near-black) | **17.74 : 1** | Pass (exceeds AAA 7:1) |
| \`#6B7280\` (slate grey) | **4.83 : 1** | Pass |
| \`#9CA3AF\` (light grey) | **2.54 : 1** | **Fail** (too faint for body or captions) |

Notice how tempting light grey placeholders (\`#9CA3AF\`) routinely fail AA legibility!

## How to Use the Dhiraj.app Color Picker

1. Open [Color Picker & Converter](https://dhiraj.app/tools/color-picker).
2. Pick a color visually or enter a HEX / RGB / HSL value.
3. Copy any converted format directly into your CSS tokens.
4. Test foreground text against your background color to confirm at least **4.5:1** for body copy (or **3:1** for large headings and UI icons).

## Common Mistakes

- **Relying solely on color to convey status:** Always pair red/green error or success states with text labels or icons for color-blind users.
- **Checking contrast without alpha blending:** Semi-transparent text fades further over tinted backgrounds.
- **Using pure \`#000\` on pure \`#FFF\` blindly:** Very slight softening (like \`#171717\` on \`#FAF9F6\`) reduces harsh glare while staying above 15:1 contrast.

## Practical Design System Workflow

Pick one primary accent, a neutral ink/background pair verified above 7:1, and muted caption text checked at least above 4.5:1 for both light and dark modes before writing CSS variables.

## Conclusion

Accessible color choices make sites clearer for every reader — outdoors, on older screens, and in low light. Check every palette pair with the [Color Picker & Converter](https://dhiraj.app/tools/color-picker).`,
  },
  {
    slug: "qr-code-generator-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "QR Code Generator Guide: PNG vs SVG, Wi-Fi Codes, and Print Reliability",
    seoTitle: "QR Code Generator Guide: PNG vs SVG & Print Tips | Dhiraj.blog",
    metaDescription:
      "Create crisp downloadable PNG or SVG QR codes locally for URLs, plain text, Wi-Fi credentials, or contact cards with practical scanning and print guidance.",
    excerpt:
      "Generate privacy-friendly static QR codes that never expire or route your visitors through third-party tracking redirects.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "qr-code-generator",
    toolSlugs: ["qr-code-generator", "url-encoder-decoder", "image-resizer"],
    tags: ["QR Code", "SVG", "PNG", "Print Design"],
    isHighImpact: false,
    furtherReadingSlugs: ["url-encoding-explained", "image-dimensions-and-aspect-ratio"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Do locally generated static QR codes expire?",
        answer:
          "No. Static QR codes encode the URL, text, or Wi-Fi string directly inside the matrix pattern — there is no middleman redirect server that can expire or start charging fees.",
      },
      {
        question: "Should I download PNG or SVG?",
        answer:
          "Use SVG for posters, flyers, packaging, and print designs because vectors scale infinitely with razor-sharp edges. Use PNG for slides, chat messages, and quick web embeds.",
      },
      {
        question: "Is it safe to generate a Wi-Fi QR code locally?",
        answer:
          "Yes — local browser generation never sends your Wi-Fi password to any external server. Still avoid sharing guest QR photos publicly on social media.",
      },
    ],
    contentMarkdown: `## Introduction

QR codes standardized under **ISO/IEC 18004** embed short URLs, contact cards, plain text, or Wi-Fi sign-in strings inside a grid of black-and-white modules with built-in error correction. Many free online generators secretly wrap your link inside a tracking redirect that later expires behind a paywall.

The [QR Code Generator on Dhiraj.app](https://dhiraj.app/tools/qr-code-generator) creates **static, direct, non-expiring PNG and SVG QR codes locally** inside your browser for URLs, text, Wi-Fi, or contact info.

## Practical Print & Scan Reliability Rules

1. **Preserve the quiet zone:** Leave clean white margin padding around all four sides — cropping tight against black squares breaks phone scanners.
2. **Keep high contrast:** Dark modules on a light matte background scan reliably; light-on-dark inverted codes fail on some older camera apps.
3. **Keep URLs short:** Shorter links produce sparser grids that scan faster from farther away.
4. **Test before printing 500 flyers:** Always scan the exported file across at least two phones (iOS and Android) before sending artwork to press.

## How to Use the Dhiraj.app QR Code Generator

1. Open [QR Code Generator](https://dhiraj.app/tools/qr-code-generator).
2. Choose your payload type (**URL, text, Wi-Fi, or contact info**).
3. Enter your details (encode special query symbols carefully if pasting complex URLs).
4. Download **SVG** for crisp printing or **PNG** for digital sharing.

## Common Mistakes

- **Printing tiny codes on glossy vinyl:** Reflections make small codes unreadable under overhead lights.
- **Putting tracking middlemen on permanent menus/packaging:** Static direct URLs never break when a third-party SaaS shuts down.
- **Scanning untrusted public QR stickers:** Remind guests never to trust unexpected sticker overlays pasted over payment or parking signs.

## Conclusion

Clean static QR codes work reliably for years with zero server dependencies. Create sharp vector or raster codes privately using the [QR Code Generator](https://dhiraj.app/tools/qr-code-generator).`,
  },
  {
    slug: "csv-to-json-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "CSV to JSON Converter Guide: Quoting, Delimiters, and Data Types",
    seoTitle: "CSV to JSON Converter Guide (RFC 4180 Rules) | Dhiraj.blog",
    metaDescription:
      "Parse CSV text or files into clean formatted JSON arrays locally in your browser while avoiding broken quotes, commas inside fields, and string-type surprises.",
    excerpt:
      "Bridge spreadsheets and modern APIs smoothly by understanding RFC 4180 quoting rules and why naive comma-splitting fails.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "csv-to-json-converter",
    toolSlugs: ["csv-to-json-converter", "json-formatter", "sql-formatter"],
    tags: ["CSV", "JSON", "Data Conversion", "APIs"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "sql-formatter-guide"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "json",
        label: "Converted CSV row example",
        input:
          '[{"city":"Pune, IN","population":3124458},{"city":"Mumbai, IN","population":12442373}]',
        shouldBeValid: true,
      },
    ],
    faqs: [
      {
        question: "Why does line.split(',') break real CSV files?",
        answer:
          'Fields containing commas (like "Pune, IN" or addresses) are wrapped in double quotes per RFC 4180. Naive splitting slices those cells in half and misaligns every column after.',
      },
      {
        question: "Are CSV files processed locally in the browser?",
        answer:
          "Yes — parsing runs entirely on your device inside the Dhiraj.app CSV ↔ JSON Converter, so spreadsheets never upload to a server.",
      },
      {
        question: "Why should postal codes and phone numbers stay strings in JSON?",
        answer:
          "Coercing values like 011001 or +9198... into numbers strips leading zeros or plus signs. Keep identifiers typed as strings.",
      },
    ],
    contentMarkdown: `## Introduction

Spreadsheets speak **CSV** (rows and columns of plain text); web apps and REST APIs speak **JSON** (structured arrays of objects). Converting cleanly between the two is one of the most frequent everyday data tasks for developers and analysts alike.

The [CSV ↔ JSON Converter on Dhiraj.app](https://dhiraj.app/tools/csv-to-json-converter) parses CSV text or local files into cleanly formatted JSON arrays directly inside your browser.

## Why RFC 4180 Quoting Rules Matter

According to [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180):

- Values containing commas, line breaks, or double quotes must be enclosed in \`"..."\`.
- Literal double quotes inside a quoted field escape as doubled quotes (\`""\`).
- Consistent header column names map cleanly to JSON object keys.

### Example Conversion

\`\`\`csv
city,role
"Pune, IN",Developer
"Mumbai, IN","Product, Design"
\`\`\`

Converted JSON:

\`\`\`json
[
  { "city": "Pune, IN", "role": "Developer" },
  { "city": "Mumbai, IN", "role": "Product, Design" }
]
\`\`\`

## How to Use the Dhiraj.app CSV ↔ JSON Converter

1. Open [CSV ↔ JSON Converter](https://dhiraj.app/tools/csv-to-json-converter).
2. Paste CSV text or pick a local CSV file.
3. Review the formatted JSON output (or flip directions for JSON → CSV).
4. Copy or validate further inside [JSON Formatter](https://dhiraj.app/tools/json-formatter) before importing into your app.

## Common Mistakes

- **Leading/trailing whitespace in headers:** \`"email "\` becomes a subtly broken JSON key with a trailing space.
- **Unmatched quotes in descriptions:** One stray \`"\` absorbs dozens of rows until the next quote appears.
- **Forgetting UTF-8 encoding:** Non-Latin names (Marathi/Hindi) garble if exported in legacy Windows-1252 encoding instead of UTF-8.

## Practical Data Migration Workflow

When moving product catalogs, employee directories, or test fixtures from Excel into a web app or MySQL seed script, export as **UTF-8 CSV**, convert locally into JSON, skim sample objects for accidental string-vs-number coercion (like postal codes or phone numbers), and validate the finished payload before uploading. Verify nested arrays or null values carefully if downstream APIs enforce strict schemas.

## Conclusion

Reliable CSV parsing respects quotes, Unicode, and column headers cleanly. Convert spreadsheets locally anytime with the [CSV ↔ JSON Converter](https://dhiraj.app/tools/csv-to-json-converter).`,
  },
  {
    slug: "text-diff-tool-guide",
    routePrefix: "technology",
    guideKind: "tool",
    title: "Text Diff Tool Guide: Spot Line-by-Line Changes in Docs, Configs & Code",
    seoTitle: "Text Comparison / Diff Tool Guide | Dhiraj.blog",
    metaDescription:
      "Compare two versions of text, contracts, JSON configs, or code line by line locally in your browser to highlight exact additions and removals.",
    excerpt:
      "Never eyeball two 200-line drafts side by side again — isolate every changed line instantaneously without uploading private documents.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "text-diff-tool",
    toolSlugs: ["text-diff-tool", "json-formatter", "text-cleanup"],
    tags: ["Diff", "Comparison", "Code Review", "Documents"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "text-cleanup-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why should I format JSON or YAML before diffing?",
        answer:
          "Comparing minified single-line JSON shows the entire line as changed. Formatting both sides first isolates only the single modified key or value.",
      },
      {
        question: "Do whitespace and line-ending differences cause false diffs?",
        answer:
          "Yes — Windows (CRLF) vs Unix (LF) line endings or trailing spaces can flag untouched lines. Running Text Cleanup first eliminates noisy formatting diffs.",
      },
      {
        question: "Is it safe to compare private drafts locally?",
        answer:
          "Browser-local diffing executes completely on your machine without transmitting text across the network.",
      },
    ],
    contentMarkdown: `## Introduction

When a vendor emails back \`agreement_final_v3.txt\`, or a config suddenly behaves differently between staging and production, hunting visually for one altered digit wastes time and misses subtle edits.

The [Text Comparison / Diff Tool on Dhiraj.app](https://dhiraj.app/tools/text-diff-tool) compares two blocks of text or code **line by line**, highlighting exact additions and removals directly in your browser.

## How Line-by-Line Diffing Works

Diff engines find the **Longest Common Subsequence (LCS)** of lines shared between Version A ("Original") and Version B ("Modified"):

- **Unchanged lines:** Stay neutral context.
- **Removed lines:** Highlighted as present only in Version A.
- **Added lines:** Highlighted as newly inserted in Version B.

Because the engine aligns context around edits, inserting one paragraph at the top does not mark the remaining 100 lines as completely different.

## How to Use the Dhiraj.app Text Diff Tool

1. Open [Text Comparison / Diff Tool](https://dhiraj.app/tools/text-diff-tool).
2. Paste your **original** text into the left panel.
3. Paste your **updated** text into the right panel.
4. Scan the highlighted additions and deletions immediately — for code/JSON, format both sides first with [JSON Formatter](https://dhiraj.app/tools/json-formatter) for crystal-clear results.

## Common Mistakes

- **Diffing unformatted one-line blobs:** Always pretty-print structured data first.
- **Missing tiny punctuation changes in prose:** Watch closely around decimal points, dates, and negation words ("not" / "excluding").
- **Ignoring trailing whitespace noise:** Normalize extra spaces via [Text Cleanup](https://dhiraj.app/tools/text-cleanup) when only wording matters.

## Everyday Non-Coding Uses

Diff tools help far beyond software teams: legal reviewers compare revised contract drafts, teachers spot subtle edits between student submissions, ops engineers compare staging versus production \`.env.example\` templates, and editors verify line edits cleanly before publishing final copy. Catching even one altered date, fee percentage, or negated clause saves expensive misunderstandings later.

## Conclusion

Objective diffing catches silent edits in seconds. Compare drafts, configs, and logs privately using the [Text Comparison / Diff Tool](https://dhiraj.app/tools/text-diff-tool).`,
  },
];
