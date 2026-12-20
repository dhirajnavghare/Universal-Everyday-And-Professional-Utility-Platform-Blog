import { isSafeRegexPattern } from "@/lib/security";
import type { CodeCheck, VerificationResult } from "@/lib/types";

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function stripSpan(input: string, openToken: string, closeToken: string): string {
  let out = "";
  let pos = 0;
  while (pos < input.length) {
    const start = input.indexOf(openToken, pos);
    if (start === -1) {
      out += input.slice(pos);
      break;
    }
    out += input.slice(pos, start);
    const end = input.indexOf(closeToken, start + openToken.length);
    if (end === -1) {
      // Unclosed token: drop the remainder so partial comment/PI markers never leak through.
      break;
    }
    pos = end + closeToken.length;
  }
  return out;
}

function stripXmlPrologAndComments(xml: string): string {
  let out = xml;
  let prev = "";
  // Loop until fixed point using linear indexOf scanning (no regex backtracking or leftover tokens).
  let guard = 0;
  while (out !== prev && guard < 10) {
    guard++;
    prev = out;
    out = stripSpan(out, "<?xml", "?>");
    out = stripSpan(out, "<?XML", "?>");
    out = stripSpan(out, "<!--", "-->");
  }
  return out.trim();
}

function isWellFormedXml(xml: string): { valid: boolean; reason: string } {
  if (xml.length > 50_000) {
    return { valid: false, reason: "XML input exceeds 50,000-character safety limit." };
  }
  if (/<!(?:DOCTYPE|ENTITY)/i.test(xml)) {
    return { valid: false, reason: "DOCTYPE/ENTITY declarations are disallowed for safety." };
  }
  const cleaned = stripXmlPrologAndComments(xml);
  if (cleaned.includes("<!--") || cleaned.includes("-->") || /<\?xml/i.test(cleaned)) {
    return { valid: false, reason: "Malformed XML comment or processing instruction." };
  }
  if (!cleaned) return { valid: false, reason: "Empty XML document." };
  const tagRegex = /<\/?([a-zA-Z_][\w:.-]*)(?:\s[^<>]*?)?\/?>/g;
  const stack: string[] = [];
  let rootCount = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const raw = match[0];
    const name = match[1]!;
    if (raw.endsWith("/>")) {
      if (stack.length === 0) rootCount++;
    } else if (raw.startsWith("</")) {
      const top = stack.pop();
      if (top !== name) {
        return {
          valid: false,
          reason: `Mismatched closing tag </${name}> (expected </${top ?? "none"}>).`,
        };
      }
    } else {
      if (stack.length === 0) rootCount++;
      stack.push(name);
    }
  }

  if (stack.length > 0) {
    return { valid: false, reason: `Unclosed tag <${stack[stack.length - 1]}>.` };
  }
  if (rootCount !== 1) {
    return { valid: false, reason: `Expected exactly 1 root element, found ${rootCount}.` };
  }
  return { valid: true, reason: "Well-formed XML structure verified." };
}

export function runCodeChecks(checks: CodeCheck[]): VerificationResult[] {
  return checks.map((check) => {
    const expectValid = check.shouldBeValid ?? true;

    if (check.type === "json") {
      try {
        JSON.parse(check.input);
        return {
          passed: expectValid,
          label: check.label,
          kind: "code",
          details: expectValid
            ? "Valid JSON parsed cleanly."
            : "Expected invalid JSON, but it parsed.",
          actual: { valid: true },
        };
      } catch (err) {
        return {
          passed: !expectValid,
          label: check.label,
          kind: "code",
          details: expectValid
            ? `JSON parse error: ${(err as Error).message}`
            : "Correctly flagged invalid JSON.",
          actual: { valid: false },
        };
      }
    }

    if (check.type === "xml") {
      const res = isWellFormedXml(check.input);
      return {
        passed: res.valid === expectValid,
        label: check.label,
        kind: "code",
        details: res.reason,
        actual: res,
      };
    }

    if (check.type === "base64") {
      const encoded = Buffer.from(check.input, "utf8").toString("base64");
      const decoded = Buffer.from(encoded, "base64").toString("utf8");
      const matchesExpected = check.expected ? encoded === check.expected : true;
      const roundTripOk = decoded === check.input;
      return {
        passed: matchesExpected && roundTripOk,
        label: check.label,
        kind: "code",
        details:
          matchesExpected && roundTripOk
            ? `Base64 verified: ${encoded}`
            : `Expected ${check.expected}, got ${encoded} (roundTrip=${roundTripOk}).`,
        expected: check.expected,
        actual: encoded,
      };
    }

    if (check.type === "uuid_v4") {
      const valid = UUID_V4_REGEX.test(check.input.trim());
      return {
        passed: valid === expectValid,
        label: check.label,
        kind: "code",
        details: valid ? "Valid RFC 4122 UUID v4 format." : "Invalid UUID v4 format.",
        actual: { valid },
      };
    }

    if (check.type === "regex") {
      const safety = isSafeRegexPattern(check.input, check.flags ?? "");
      if (!safety.ok) {
        return {
          passed: false,
          label: check.label,
          kind: "code",
          details: safety.error || "Regex rejected by safety guard.",
        };
      }
      if (check.expected !== undefined && check.expected.length > 500) {
        return {
          passed: false,
          label: check.label,
          kind: "code",
          details: "Regex test target exceeds 500-character safety limit.",
        };
      }
      try {
        const re = new RegExp(check.input, check.flags ?? "");
        if (check.expected !== undefined) {
          const matched = re.test(check.expected);
          return {
            passed: matched === expectValid,
            label: check.label,
            kind: "code",
            details: matched
              ? `Regex /${check.input}/${check.flags ?? ""} matched "${check.expected}".`
              : `Regex /${check.input}/${check.flags ?? ""} did not match "${check.expected}".`,
            actual: { matched },
          };
        }
        return {
          passed: expectValid,
          label: check.label,
          kind: "code",
          details: "Regex compiled safely.",
          actual: { valid: true },
        };
      } catch (err) {
        return {
          passed: !expectValid,
          label: check.label,
          kind: "code",
          details: `Regex error: ${(err as Error).message}`,
          actual: { valid: false },
        };
      }
    }

    return {
      passed: false,
      label: check.label,
      kind: "code",
      details: `Unsupported code check type: ${String(check.type)}`,
    };
  });
}
