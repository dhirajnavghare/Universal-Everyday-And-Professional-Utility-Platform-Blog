import type { SeedGuide } from "../types";

export const EDUCATION_TOOL_GUIDES: SeedGuide[] = [
  {
    slug: "marks-calculator-guide",
    routePrefix: "education",
    guideKind: "tool",
    title: "Marks & Subject Average Calculator Guide: Percentage & Pass Checks",
    seoTitle: "Marks & Subject Average Calculator Guide | Dhiraj.blog",
    metaDescription:
      "Total marks across multiple subjects, calculate overall percentage and average score accurately, and check pass/fail thresholds even with mixed max marks.",
    excerpt:
      "Avoid skewed averages when subjects carry different total marks (like 100-mark theory vs 50-mark practicals) using exact ratio totals.",
    categorySlug: "education-and-learning",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "marks-calculator",
    toolSlugs: ["marks-calculator", "grade-calculator", "percentage-calculator"],
    tags: ["Marks", "Exams", "Percentage", "Students"],
    isHighImpact: false,
    furtherReadingSlugs: ["grade-calculator-guide", "gpa-cgpa-and-percentage-explained"],
    calculationChecks: [
      {
        type: "marks",
        label: "Five 100-mark subjects: 82, 76, 91, 68, 88",
        inputs: { obtained: [82, 76, 91, 68, 88], total: [100, 100, 100, 100, 100] },
        expected: { totalObtained: 405, totalMax: 500, percentage: 81, averageMarks: 81 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "Why can averaging subject percentages give a wrong overall percentage?",
        answer:
          "Averaging percentages works only when every subject has the exact same maximum marks. When one paper is out of 100 and a lab is out of 50, summing obtained ÷ total max gives the true weighted percentage.",
      },
      {
        question: "Does passing overall always mean passing every subject?",
        answer:
          "Usually no — most boards and universities require passing each individual subject (for example, 33% or 40%) alongside the overall aggregate.",
      },
      {
        question: "Can teachers check class entries rapidly?",
        answer:
          "Yes — enter each subject's obtained and maximum marks side by side to get total, percentage, average, and pass/fail status immediately.",
      },
    ],
    contentMarkdown: `## Introduction

Report cards, internal assessments, and scholarship applications routinely ask for three numbers: **total marks obtained**, **overall percentage**, and **average score per subject**. Adding them manually gets error-prone when practical exams are scored out of 25 or 50 alongside 100-mark theory papers.

The [Marks & Subject Average Calculator on Dhiraj.app](https://dhiraj.app/tools/marks-calculator) totals marks across subjects, computes overall percentage and average, and flags pass/fail status immediately.

## The Correct Overall Percentage Formula

- **Total Obtained** = sum of marks scored across all subjects
- **Total Maximum** = sum of maximum possible marks across all subjects
- **Overall Percentage** = \`(Total Obtained ÷ Total Maximum) × 100\`
- **Simple Average per Subject** = \`Total Obtained ÷ Number of Subjects\`

### Worked Example

Five subjects, each out of **100 marks**: \`82, 76, 91, 68, 88\`.

- Total obtained: \`82 + 76 + 91 + 68 + 88 = 405\`
- Total maximum: \`500\`
- Overall percentage: \`(405 ÷ 500) × 100 = 81.00%\`
- Average score per subject: \`405 ÷ 5 = 81.00\`

## How to Use the Dhiraj.app Marks Calculator

1. Open [Marks & Subject Average Calculator](https://dhiraj.app/tools/marks-calculator).
2. Enter each subject name (optional), **marks obtained**, and **maximum marks**.
3. Add or remove rows to match your exact exam card.
4. Review the aggregate total, overall percentage, subject average, and pass/fail readout.

## Common Mistakes

- **Taking an unweighted mean of percentages when max marks differ:** Scoring 40/50 (80%) and 40/100 (40%) yields **80/150 = 53.33%**, never 60%!
- **Omitting optional or additional subjects incorrectly:** Follow your exam board's official "best of five" or compulsory-subject rules.
- **Ignoring minimum practical/theory split rules:** Always double-check board pass thresholds per component.

## Weighted vs Unweighted Example

Suppose a student scores **40 out of 50** (80%) in a practical lab and **40 out of 100** (40%) in theory. Taking a careless average of the two percentages gives 60%. Summing actual marks instead reveals **80 out of 150**, or **53.33%**, which matches how official mark sheets compute aggregates. Checking totals early helps students prioritize heavy-weight papers before finals.

## Conclusion

Clear aggregate checks catch transcription slips before forms or report cards go out. Total your next exam sheet cleanly with the [Marks & Subject Average Calculator](https://dhiraj.app/tools/marks-calculator).`,
  },
  {
    slug: "grade-calculator-guide",
    routePrefix: "education",
    guideKind: "tool",
    title: "Grade & Grading Scale Calculator Guide: Customizable Letter Thresholds",
    seoTitle: "Grade Calculator Guide: Letter Scales & Cut-Offs | Dhiraj.blog",
    metaDescription:
      "Convert numeric percentages into letter grades (A+, A, B+, etc.) using customizable threshold scales suited for schools, Indian colleges, and US GPA bands.",
    excerpt:
      "Because an 85% might be an 'A' at one university and a 'B' at another, always map scores against your institution's exact grading bands.",
    categorySlug: "education-and-learning",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "grade-calculator",
    toolSlugs: ["grade-calculator", "marks-calculator", "gpa-calculator"],
    tags: ["Grades", "Grading Scale", "Teachers", "Education"],
    isHighImpact: false,
    furtherReadingSlugs: ["marks-calculator-guide", "gpa-cgpa-and-percentage-explained"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why isn't there one universal letter-grade scale?",
        answer:
          "Different boards and countries set distinct cut-offs: many Indian 10-point systems treat 90%+ as O/A+ and 80%+ as A, while typical US 4.0 scales set 93%+ as A and 83–86% as B.",
      },
      {
        question: "What is absolute vs relative grading?",
        answer:
          "Absolute grading applies fixed percentage thresholds (e.g., 80% = A). Relative grading curves bands based on the class mean and standard deviation.",
      },
      {
        question: "Can I customize thresholds inside the tool?",
        answer:
          "Yes — the Dhiraj.app Grade Calculator lets you edit percentage thresholds to match your exact syllabus or school rubric.",
      },
    ],
    contentMarkdown: `## Introduction

A raw score of **84%** means very different things across institutions. In a 10-point Indian university rubric it may map to **A (9 points)**; in a US 4.0 rubric it typically lands around **B (3.0 points)**. Using hardcoded cut-offs misleads both students estimating transcripts and teachers preparing class sheets.

The [Grade & Grading Scale Calculator on Dhiraj.app](https://dhiraj.app/tools/grade-calculator) maps numeric percentages to letter grades and grade points using **customizable percentage thresholds**.

## Sample Default vs US Scale Comparison

| Letter Band (Example) | Typical 10-Point Band | Typical US 4.0 Band |
| --- | --- | --- |
| Top Band (\`A+\` / \`A\`) | 90%–100% (10 pts) | 93%–100% (4.0 pts) |
| High Band (\`A\` / \`A-\`) | 80%–89% (9 pts) | 90%–92% (3.7 pts) |
| Strong Pass (\`B+\`) | 70%–79% (8 pts) | 87%–89% (3.3 pts) |
| Pass Floor | 40%–49% (5 pts) | 60%–69% (1.0 pts) |

*(Illustrative defaults only — always enter the exact rubric published on your syllabus or handbook.)*

## How to Use the Dhiraj.app Grade Calculator

1. Open [Grade & Grading Scale Calculator](https://dhiraj.app/tools/grade-calculator).
2. Review or customize the percentage thresholds and grade labels to match your institution's rubric.
3. Enter your score percentage (or obtained/total marks).
4. Read the matching letter grade and grade point instantly — then combine multiple weighted courses inside the [GPA Calculator](https://dhiraj.app/tools/gpa-calculator).

## Common Mistakes

- **Converting percentage grades straight onto another country's transcript:** Foreign admissions offices evaluate transcripts natively; never self-convert officially without guidance.
- **Forgetting inclusive boundary rounding:** Check whether \`79.6%\` rounds to \`80%\` before applying the band cutoff.
- **Ignoring relative-grading courses:** Fixed scales cannot predict curved grades until class statistics are released.

## Teacher Rubric Tip

When designing a course rubric, write percentage boundaries without gaps or overlaps — for instance, \`80.00–89.99\` and \`90.00–100.00\` — and state explicitly whether borderline fractional percentages like \`79.5%\` round upward before grading starts. That single sentence prevents most post-exam recalculation disputes.

## Conclusion

Matching the exact grading rubric prevents surprises on final transcripts and class assessments. Verify scores cleanly with the [Grade & Grading Scale Calculator](https://dhiraj.app/tools/grade-calculator).`,
  },
  {
    slug: "cgpa-calculator-guide",
    routePrefix: "education",
    guideKind: "tool",
    title: "CGPA Calculator Guide: Combine Semesters & Convert to Percentage Safely",
    seoTitle: "CGPA Calculator Guide: Semesters & Percentage | Dhiraj.blog",
    metaDescription:
      "Combine multiple semester GPAs accurately into cumulative CGPA and convert CGPA to percentage using an editable multiplier (always check university rules).",
    excerpt:
      "Why averaging semester GPAs works only when credits match — and how to convert CGPA to percentage honestly for job or admission forms.",
    categorySlug: "education-and-learning",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "cgpa-calculator",
    toolSlugs: ["cgpa-calculator", "gpa-calculator", "marks-calculator"],
    tags: ["CGPA", "Percentage Conversion", "University", "Students"],
    isHighImpact: false,
    furtherReadingSlugs: ["gpa-cgpa-and-percentage-explained", "grade-calculator-guide"],
    calculationChecks: [
      {
        type: "cgpa",
        label: "8.2 CGPA with 9.5 multiplier equals 77.9%",
        inputs: { cgpa: 8.2, multiplier: 9.5 },
        expected: { percentage: 77.9 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "Does every university use the 9.5 multiplier to convert CGPA to percentage?",
        answer:
          "No! While 9.5 is common (notably CBSE's historical scale), many universities publish their own formulas (such as ×10, (CGPA − 0.75) × 10, or (CGPA − 0.5) × 10). Always use the official formula printed on your transcript or university notice.",
      },
      {
        question: "Can I simply average 8 semester SGPAs?",
        answer:
          "Only if every semester carries the exact same credit total. When Semester 1 has 18 credits and Semester 4 has 24 credits, credit-weighting gives the true CGPA.",
      },
      {
        question: "What should I put on a job form that asks for percentage?",
        answer:
          "Check your university's official conversion certificate first and retain a copy for document verification.",
      },
    ],
    contentMarkdown: `## Introduction

**SGPA** measures a single semester; **CGPA** (Cumulative Grade Point Average) tracks your entire degree. When applying for placements, postgraduate programs, or government exams, forms often ask you to combine semesters and express CGPA as an equivalent percentage.

The [CGPA Calculator on Dhiraj.app](https://dhiraj.app/tools/cgpa-calculator) combines multiple semester GPAs (with optional credit weighting) and converts CGPA to percentage using an **editable formula multiplier**.

## Credit-Weighted CGPA Formula

\`CGPA = Σ (Semester GPA × Semester Credits) ÷ Σ (Semester Credits)\`

### Percentage Conversion Example (Editable Formula)

Using an illustrative **9.5 multiplier** on a **8.2 CGPA**:

\`8.2 × 9.5 = 77.90%\`

Always double-check your own university's official rule before submitting official applications — multipliers vary across institutions (e.g., \`× 9.5\`, \`× 10\`, or offset formulas like \`(CGPA − 0.75) × 10\`).

## How to Use the Dhiraj.app CGPA Calculator

1. Open [CGPA Calculator](https://dhiraj.app/tools/cgpa-calculator).
2. Add each semester's **SGPA** and **total credits**.
3. Read your cumulative **CGPA** updated automatically.
4. Set the **conversion multiplier** matching your university's official circular to see the equivalent percentage.

## Common Mistakes

- **Blindly assuming 9.5 applies universally:** Using the wrong university formula can under- or over-state eligibility percentages on strict recruitment forms.
- **Averaging unequal semesters directly:** Heavy project semesters with 24+ credits pull CGPA harder than lighter 16-credit semesters.
- **Mixing 4.0-scale and 10.0-scale records:** Keep each qualification on its native scale.

## Practical Verification Before Applications

Before filling placement portals or postgraduate admissions forms, download your university's official conversion circular or check the reverse side of your printed transcript. Save a PDF copy of that notice alongside your mark sheets so recruiters and credential evaluators can verify your exact percentage calculation instantly without delays or mismatches.

## Real-World Example: Unequal Credits

Imagine earning **9.0** in a 16-credit semester and **7.5** in a 24-credit semester. A naive average says \`8.25\`. True credit-weighted CGPA calculates \`(9.0 × 16 + 7.5 × 24) ÷ 40 = 324 ÷ 40 = 8.10\` — showing why heavier project semesters carry far more pull on final standing.

## Conclusion

Combining semesters with real credit weights and checking your official conversion multiplier keeps applications accurate and dispute-free. Calculate cleanly with [CGPA Calculator](https://dhiraj.app/tools/cgpa-calculator).`,
  },
  {
    slug: "study-timetable-guide",
    routePrefix: "education",
    guideKind: "tool",
    title: "Study & Class Timetable Guide: Build a Realistic Weekly Routine",
    seoTitle: "Study & Class Timetable Builder Guide | Dhiraj.blog",
    metaDescription:
      "Build a balanced, printable weekly study and class timetable saved locally in your browser with realistic revision blocks, breaks, and sleep protection.",
    excerpt:
      "Design a sustainable weekly timetable you can actually stick to past Day 3 — zero logins, saved locally, and ready to print.",
    categorySlug: "education-and-learning",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "study-timetable",
    toolSlugs: ["study-timetable", "pomodoro-timer", "attendance-percentage-calculator"],
    tags: ["Study Timetable", "Exam Prep", "Students", "Routine"],
    isHighImpact: false,
    furtherReadingSlugs: ["pomodoro-timer-guide", "attendance-percentage-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Where is my timetable stored?",
        answer:
          "Your study schedule is stored privately in your browser's local storage — no account needed and nothing uploaded.",
      },
      {
        question: "How should I arrange tough subjects?",
        answer:
          "Place concept-heavy subjects (like maths, coding, or physics) during your highest-energy hours, and lighter reading or flashcard review in lower-energy slots.",
      },
      {
        question: "Should I leave empty slots in a weekly timetable?",
        answer:
          "Yes — leave 1–2 buffer/catch-up blocks per week so one missed session doesn't collapse the whole schedule.",
      },
    ],
    contentMarkdown: `## Introduction

Overambitious 14-hour study plans collapse by Wednesday. The best timetables reflect **real class timings, meal breaks, sleep, and active recall**, leaving enough breathing room that you actually finish what you planned.

The [Study & Class Timetable on Dhiraj.app](https://dhiraj.app/tools/study-timetable) helps you assemble a clean weekly grid saved locally in your browser and styled for effortless printing.

## Four Principles of a Timetable That Sticks

1. **Block fixed commitments first:** Fill in lectures, labs, commute, meals, and sleep before adding self-study.
2. **Interleave subjects:** Switching between two or three focused subjects beats marathon 6-hour single-subject cramming.
3. **Name the method, not just the subject:** Write *"Physics — solve 10 numericals"* instead of vague *"Physics."*
4. **Reserve Sunday or Friday evening as a buffer:** Catch up on unfinished topics without guilt.

## How to Use the Dhiraj.app Study Timetable

1. Open [Study & Class Timetable](https://dhiraj.app/tools/study-timetable).
2. Add your weekly classes and dedicated self-study blocks across days.
3. Pair tough revision blocks with the [Pomodoro Timer](https://dhiraj.app/tools/pomodoro-timer) (25/5 or 50/10 cycles).
4. Print or Save-as-PDF and keep a copy pinned above your desk.

## Common Mistakes

- **Cutting sleep to add study hours:** Memory consolidation depends on solid rest; tired study produces poor retention.
- **Skipping practice tests in favour of passive re-reading:** Active problem-solving builds far stronger exam recall.
- **Forgetting browser-local backup:** Print or export a PDF snapshot before clearing browser storage.

## Weekly Review Routine

Take ten minutes every Sunday evening to review which planned study blocks actually worked and which got interrupted. Shift dense problem-solving subjects into morning or high-focus windows and shorten blocks that consistently lose concentration. Small weekly adjustments compound dramatically across an entire semester or competitive exam season.

## Conclusion

A realistic, visible schedule turns exam preparation into calm daily momentum. Map out your week cleanly inside [Study & Class Timetable](https://dhiraj.app/tools/study-timetable).`,
  },
  {
    slug: "scientific-calculator-guide",
    routePrefix: "education",
    guideKind: "tool",
    title: "Scientific Calculator Guide: DEG vs RAD, Logs, Powers & Order of Operations",
    seoTitle: "Scientific Calculator Guide: DEG/RAD, Logs & Roots | Dhiraj.blog",
    metaDescription:
      "Use a safe expression-based scientific calculator supporting trigonometry (DEG/RAD), log/ln, roots, powers, and constants (pi, e) without syntax traps.",
    excerpt:
      "Avoid the single most common trigonometry bug (DEG vs RAD) and evaluate multi-step expressions reliably in your browser.",
    categorySlug: "education-and-learning",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "scientific-calculator",
    toolSlugs: ["scientific-calculator", "unit-converter", "percentage-calculator"],
    tags: ["Scientific Calculator", "Trigonometry", "Logarithms", "Math"],
    isHighImpact: false,
    furtherReadingSlugs: ["unit-conversions-explained", "marks-calculator-guide"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why did sin(30) give -0.988 instead of 0.5?",
        answer:
          "Because the calculator was in RAD (radians) mode instead of DEG (degrees). In degrees, sin(30°) = 0.5; in radians, 30 rad ≈ 1,718.87°.",
      },
      {
        question: "What is the difference between log() and ln()?",
        answer:
          "log(x) is the base-10 common logarithm (log(100) = 2), whereas ln(x) is the natural logarithm base e (ln(e) = 1).",
      },
      {
        question: "Does the Dhiraj.app Scientific Calculator execute JavaScript eval()?",
        answer:
          "No — it evaluates formulas using a dedicated, safe recursive-descent math parser that supports only allowed mathematical operators, constants, and functions.",
      },
    ],
    contentMarkdown: `## Introduction

When physics homework, engineering labs, or statistics problems combine parentheses, exponents, roots, logarithms, and trigonometry, single-button phone calculators quickly become awkward.

The [Scientific Calculator on Dhiraj.app](https://dhiraj.app/tools/scientific-calculator) uses a **safe expression parser** (no \`eval()\`) supporting \`+\`, \`-\`, \`*\`, \`/\`, \`^\`, \`%\`, parentheses, constants (\`pi\`, \`e\`), and standard functions: \`sin\`, \`cos\`, \`tan\`, \`asin\`, \`acos\`, \`atan\`, \`sqrt\`, \`log\`, \`ln\`, \`abs\`, \`floor\`, \`ceil\`, and \`exp\`.

## Quick Reference Expressions

| Expression | Mode | Result |
| --- | --- | --- |
| \`sin(30)\` | **DEG** | \`0.5\` |
| \`cos(pi)\` | **RAD** | \`-1\` |
| \`log(1000)\` | either | \`3\` |
| \`sqrt(144) + 2^3\` | either | \`20\` |

## Precedence (Order of Operations)

Expressions evaluate strictly in mathematical order:
1. Parentheses \`(...)\`
2. Unary signs (\`-x\`)
3. Exponents \`^\` (right-associative: \`2^3^2 = 512\`)
4. Multiplication \`*\`, division \`/\`, modulo \`%\`
5. Addition \`+\` and subtraction \`-\`

## How to Use the Dhiraj.app Scientific Calculator

1. Open [Scientific Calculator](https://dhiraj.app/tools/scientific-calculator).
2. Confirm your angle mode toggle (**DEG** for geometry/school physics, **RAD** for calculus/signals).
3. Type or tap your full expression using balanced parentheses.
4. Review the exact computed output (errors like unmatched parentheses or division by zero show clear messages).

## Common Mistakes

- **Forgetting to switch DEG/RAD** between calculus and triangle problems.
- **Ambiguous fractions without parentheses:** Write \`(a + b) / (c + d)\`, never \`a + b / c + d\`.
- **Confusing \`log\` (base 10) with \`ln\` (base \`e\`):** Double-check which logarithm your formula expects.

## Practical Tips for Engineering & Physics Homework

Keep intermediate values unrounded inside one compound expression rather than copying rounded decimals between calculator steps. Writing \`sqrt((3^2) + (4^2))\` or \`(1000 * exp(0.08 * 5))\` gives exact double-precision intermediate math before rounding only the final answer to match your assignment's significant-figure requirement. For unit conversions after computing a physical result, hop directly to the [Unit Converter](https://dhiraj.app/tools/unit-converter).

## Safe Expression Syntax

Because Dhiraj.app's evaluator parses strictly known mathematical tokens and functions without dynamic code execution, accidental typos produce readable error messages instead of silently miscomputing results — keeping browser sessions predictable and safe.

## Conclusion

Clear expression syntax prevents silent precedence mistakes and lets you verify multi-step homework cleanly. Calculate safely with the [Scientific Calculator](https://dhiraj.app/tools/scientific-calculator).`,
  },
];
