# Article Research Sources & Standards Reference

Every technical specification, standard, and reference URL cited in the Dhiraj.blog article ecosystem was independently verified against official issuing bodies and Dhiraj.app source code (`commit 7544556`). No competitor blogs were scraped or rewritten, and no fabricated statistics or unverified citations are included.

## 1. Official First-Party Tool Source

- **Dhiraj.app Tool Catalogue & Engines:** `/Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform` (`commit 7544556`)
  - `lib/tools/definitions/{everyday,productivity,developer,education,finance,documents,writing,lifestyle,business}.ts`
  - `lib/engines/{everyday,finance,productivity,education,developer,text-lifestyle}.ts`
  - `features/developer/SecurityAndRef.tsx` (confirmed Web Crypto API `SHA-1`, `SHA-256`, `SHA-384`, `SHA-512` — MD5 is intentionally NOT claimed)
  - Official public catalogue snapshot: [data/dhiraj-app-catalogue.snapshot.json](file:///Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform-Blog/data/dhiraj-app-catalogue.snapshot.json)
  - Official sync endpoints: `GET https://dhiraj.app/llms.txt`, `POST https://dhiraj.app/api/mcp`

## 2. Authoritative Technical & Web Standards

| Domain / Topic | Standard / Document | Official Verified URL |
| --- | --- | --- |
| JSON Syntax & Types | IETF RFC 8259 — The JavaScript Object Notation (JSON) Data Interchange Format | https://datatracker.ietf.org/doc/html/rfc8259 |
| Base64 Encoding | IETF RFC 4648 — The Base16, Base32, and Base64 Data Encodings | https://datatracker.ietf.org/doc/html/rfc4648 |
| UUID Format | IETF RFC 9562 — Universally Unique IDentifiers (UUIDs) | https://datatracker.ietf.org/doc/html/rfc9562 |
| URI / URL Percent-Encoding | IETF RFC 3986 — Uniform Resource Identifier (URI): Generic Syntax | https://datatracker.ietf.org/doc/html/rfc3986 |
| CSV Format | IETF RFC 4180 — Common Format and MIME Type for CSV Files | https://www.rfc-editor.org/rfc/rfc4180 |
| HTTP Semantics & Status Codes | IETF RFC 9110 — HTTP Semantics | https://datatracker.ietf.org/doc/html/rfc9110 |
| YAML 1.2.2 | YAML Ain't Markup Language (YAML™) Version 1.2.2 Specification | https://yaml.org/spec/1.2.2/ |
| SHA-1 / SHA-256 / SHA-384 / SHA-512 | NIST FIPS 180-4 — Secure Hash Standard (SHS) | https://csrc.nist.gov/pubs/fips/180-4/upd1/final |
| Browser Hashing API | MDN Web Docs — `SubtleCrypto.digest()` (Web Crypto API) | https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest |
| Web Cryptography Spec | W3C Web Cryptography API | https://www.w3.org/TR/WebCrypto/ |
| Color Contrast & Accessibility | W3C WCAG 2.2 Recommendation | https://www.w3.org/TR/WCAG22/ |
| Contrast (Minimum) 1.4.3 | W3C Understanding SC 1.4.3 (4.5:1 / 3:1 relative luminance) | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html |
| PDF 2.0 File Format | ISO 32000-2 (PDF 2.0 Specification) | https://www.iso.org/standard/75839.html |
| QR Code Symbology | ISO/IEC 18004 (QR Code Bar Code Symbology) | https://www.iso.org/standard/87759.html |
| WebP Image Format | Google Developers — WebP Compression Documentation | https://developers.google.com/speed/webp |
| Time Zones & DST | IANA Time Zone Database | https://www.iana.org/time-zones |

## 3. Programmatic Formula & Test-Case Verification

All worked numeric and technical examples across the corpus are verified programmatically via:
- [src/lib/verification/calculators.ts](file:///Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform-Blog/src/lib/verification/calculators.ts) — 25 calculation verifier engines (`46/46` assertions passing)
- [src/lib/verification/code-validator.ts](file:///Users/dhirajnavghare/Developer/Universal-Everyday-And-Professional-Utility-Platform-Blog/src/lib/verification/code-validator.ts) — JSON, XML (with `DOCTYPE`/`ENTITY` guard), Base64 round-trip, RFC 4122/9562 UUID v4, and safe-regex validators (`13/13` assertions passing)
- Node.js `crypto.createHash` and W3C relative-luminance scripts executed during authoring to verify SHA-256/SHA-1 digests and WCAG contrast ratios (`#111827` = `17.74:1`, `#6B7280` = `4.83:1`, `#9CA3AF` = `2.54:1` on `#FFFFFF`).

## 4. Non-Advice & Institutional Caveats

- **Finance, Money Math & Small Business:** Every guide includes an explicit educational non-advice disclaimer noting it explains arithmetic only and does not constitute financial, investment, tax, or legal advice.
- **CGPA Conversion:** Explicitly states the `9.5` multiplier is illustrative only and directs readers to verify their specific university's official conversion notice.
- **EMI Calculator Status:** Preserves honesty that `emi-calculator` is NOT currently an active tool page on `dhiraj.app`.
