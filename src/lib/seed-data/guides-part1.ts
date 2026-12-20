import type {
  CalculationCheck,
  CodeCheck,
  FaqItem,
  ArticleStatus,
  SupportedLocale,
} from "@/lib/types";

export interface SeedGuide {
  slug: string;
  routePrefix: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  categorySlug: string;
  locale: SupportedLocale;
  status: ArticleStatus;
  primaryToolSlug: string | null;
  toolSlugs: string[];
  tags: string[];
  isHighImpact: boolean;
  furtherReadingSlugs: string[];
  faqs: FaqItem[];
  calculationChecks: CalculationCheck[];
  codeChecks: CodeCheck[];
  contentMarkdown: string;
}

export const SEED_GUIDES_PART_1: SeedGuide[] = [
  {
    slug: "how-emi-works",
    routePrefix: "guides",
    title: "How EMI Works: Formula, Worked Examples, and Tenure Trade-Offs",
    seoTitle: "How EMI Works: Formula & Loan Tenure Explained | Dhiraj.blog",
    metaDescription:
      "Learn what EMI means, how reducing-balance EMI is calculated step by step, principal versus interest splits, and how loan tenure changes total interest paid.",
    excerpt:
      "Understand the exact reducing-balance formula behind Equated Monthly Instalments (EMI), with worked ₹5,00,000 examples comparing 5-year and 10-year tenures.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "monthly-budget-planner",
    toolSlugs: [
      "monthly-budget-planner",
      "compound-interest-calculator",
      "simple-interest-calculator",
    ],
    tags: ["EMI", "Loan Math", "Amortisation", "Personal Finance Basics"],
    isHighImpact: true,
    furtherReadingSlugs: [
      "compound-interest-explained",
      "simple-interest-explained",
      "budgeting-fundamentals-50-30-20",
    ],
    calculationChecks: [
      {
        type: "emi",
        label: "₹5,00,000 loan at 9% p.a. for 60 months",
        inputs: { principal: 500000, annualRatePercent: 9, tenureMonths: 60 },
        expected: { emi: 10379.18, totalPayment: 622750.66, totalInterest: 122750.66 },
        tolerance: 0.5,
      },
      {
        type: "emi",
        label: "₹5,00,000 loan at 9% p.a. for 120 months",
        inputs: { principal: 500000, annualRatePercent: 9, tenureMonths: 120 },
        expected: { emi: 6333.79, totalPayment: 760054.64, totalInterest: 260054.64 },
        tolerance: 0.5,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "Why is my interest share higher during the early months of an EMI?",
        answer:
          "Under the reducing-balance method, interest each month is charged on the remaining unpaid principal. Because the balance is largest at the beginning, early EMIs go mostly toward interest; later EMIs reduce principal faster.",
      },
      {
        question: "Does Dhiraj.app currently have a dedicated EMI Calculator?",
        answer:
          "Not yet. While a standalone EMI calculator is not currently published on Dhiraj.app, you can test monthly affordability with the Monthly Budget Planner and explore compounding mechanics with the Compound Interest Calculator.",
      },
      {
        question: "What happens to total interest if I double the loan tenure?",
        answer:
          "Doubling the tenure lowers the monthly instalment, but the principal remains outstanding for twice as long. On a ₹5,00,000 loan at 9% p.a., extending from 5 years to 10 years cuts the EMI from ₹10,379.18 to ₹6,333.79 while more than doubling total interest from ₹1,22,750.66 to ₹2,60,054.64.",
      },
    ],
    contentMarkdown: `## Introduction

When you borrow money for a vehicle, home, or education and repay it in fixed monthly amounts, that fixed payment is called an **Equated Monthly Instalment (EMI)**. Even though the total monthly amount stays constant for a fixed-rate loan, the internal split between **principal repayment** and **interest cost** shifts every single month.

Educational note: This guide explains mathematical formulas and concepts only. It does not constitute financial, investment, tax, or legal advice. Verify exact terms, rates, and eligibility with your bank, lender, or a qualified advisor.

> **Companion tool status:** A dedicated EMI Calculator is not currently live on Dhiraj.app. To stress-test whether a monthly payment fits your household cash flow, you can use the verified [Monthly & Household Budget Planner](https://dhiraj.app/tools/monthly-budget-planner), and compare interest growth using the [Compound Interest Calculator](https://dhiraj.app/tools/compound-interest-calculator).

## The Reducing-Balance EMI Formula

Most modern term loans use the **reducing-balance method**, where interest is calculated only on the unpaid balance remaining after your previous payment:

\`\`\`text
EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)

Where:
  P = Principal loan amount
  r = Monthly interest rate = (Annual Rate % ÷ 12) ÷ 100
  n = Total number of monthly instalments (years × 12)
\`\`\`

Notice the distinction between annual percentage rate and monthly rate. A 9% per annum loan means **r = 0.09 ÷ 12 = 0.0075** per month — never plug \`9\` or \`0.09\` directly into the monthly formula.

## Step-by-Step Worked Example

Suppose you evaluate a **₹5,00,000** loan at **9% annual interest** for **5 years (60 months)**:

1. **Identify inputs:** \`P = 500000\`, \`r = 0.09 / 12 = 0.0075\`, \`n = 60\`.
2. **Compute growth factor:** \`(1 + 0.0075)^60 ≈ 1.565681\`.
3. **Numerator:** \`500000 × 0.0075 × 1.565681 ≈ 5871.30\`.
4. **Denominator:** \`1.565681 - 1 = 0.565681\`.
5. **Monthly EMI:** \`5871.30 / 0.565681 ≈ ₹10,379.18\`.
6. **Total repaid over 60 months:** \`₹10,379.18 × 60 ≈ ₹6,22,750.66\`.
7. **Total interest paid:** \`₹6,22,750.66 - ₹5,00,000 = ₹1,22,750.66\`.

## Understanding an Amortisation Schedule

An amortisation schedule shows how each instalment reduces your balance month by month. Using the example above for Month 1:

- **Opening balance:** ₹5,00,000.00
- **Month 1 interest:** \`₹5,00,000 × 0.0075 = ₹3,750.00\`
- **Month 1 principal repaid:** \`₹10,379.18 - ₹3,750.00 = ₹6,629.18\`
- **Closing balance:** \`₹5,00,000 - ₹6,629.18 = ₹4,93,370.82\`

In Month 2, interest is computed on ₹4,93,370.82 instead of ₹5,00,000. Because interest shrinks slightly each month while the EMI stays fixed, the principal component rises smoothly until the balance reaches zero at Month 60.

## How Tenure Affects Total Interest

Choosing between a lower monthly payment and a lower total cost is a classic trade-off. Comparing the exact same ₹5,00,000 principal at 9% p.a.:

| Tenure | Monthly EMI | Total Repaid | Total Interest |
| --- | --- | --- | --- |
| 5 years (60 months) | ₹10,379.18 | ₹6,22,750.66 | ₹1,22,750.66 |
| 10 years (120 months) | ₹6,333.79 | ₹7,60,054.64 | ₹2,60,054.64 |

Extending the tenure cuts your monthly commitment by **₹4,045.39**, yet adds **₹1,37,303.98** in extra interest cost — more than doubling the interest bill.

## Common Mistakes

- **Comparing flat rates with reducing-balance rates:** A "6% flat rate" charges interest on the full original principal for the entire tenure, making its effective cost roughly double a 6% reducing-balance loan.
- **Ignoring processing fees and insurance:** The EMI formula covers only principal and nominal interest, not one-time documentation fees, GST on charges, or optional policies.
- **Forgetting floating-rate resets:** If an interest rate is variable, your EMI or remaining tenure can change when benchmark rates move.
- **Stretching tenure without checking prepayment rules:** A longer tenure lowers risk in tight months, but only if you confirm whether partial prepayments carry penalties.

## Practical Next Steps

Before committing to any monthly repayment obligation, plug your current income, essentials, and proposed monthly instalment into the [Monthly & Household Budget Planner](https://dhiraj.app/tools/monthly-budget-planner) to see how much buffer remains for emergencies and irregular expenses.

## Conclusion

EMI is simply a predictable repayment schedule built on reducing-balance arithmetic. Once you separate the monthly instalment from the total interest cost across the full tenure, comparing loan offers becomes a clear math exercise rather than guesswork. Always verify exact repayment schedules with your lender before signing any agreement.`,
  },
  {
    slug: "compound-interest-explained",
    routePrefix: "guides",
    title: "Compound Interest Explained: Formula, Frequency, and Real Math",
    seoTitle: "Compound Interest Explained with Examples | Dhiraj.blog",
    metaDescription:
      "Understand how compound interest works, why compounding frequency matters, how effective annual rate is calculated, and how it compares to simple interest.",
    excerpt:
      "See how interest earns interest across annual, quarterly, and monthly compounding using verified ₹1,00,000 examples and the effective annual rate formula.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "compound-interest-calculator",
    toolSlugs: [
      "compound-interest-calculator",
      "simple-interest-calculator",
      "percentage-calculator",
    ],
    tags: ["Compound Interest", "Effective Annual Rate", "Money Math"],
    isHighImpact: true,
    furtherReadingSlugs: [
      "simple-interest-explained",
      "how-emi-works",
      "how-to-calculate-percentage",
    ],
    calculationChecks: [
      {
        type: "compound_interest",
        label: "₹1,00,000 at 8% for 5 years compounded annually",
        inputs: { principal: 100000, ratePercent: 8, years: 5, compoundingPerYear: 1 },
        expected: { totalAmount: 146932.81, interest: 46932.81 },
        tolerance: 0.2,
      },
      {
        type: "compound_interest",
        label: "₹1,00,000 at 8% for 5 years compounded quarterly",
        inputs: { principal: 100000, ratePercent: 8, years: 5, compoundingPerYear: 4 },
        expected: { totalAmount: 148594.74, interest: 48594.74, effectiveAnnualRate: 8.243 },
        tolerance: 0.2,
      },
      {
        type: "compound_interest",
        label: "₹1,00,000 at 8% for 5 years compounded monthly",
        inputs: { principal: 100000, ratePercent: 8, years: 5, compoundingPerYear: 12 },
        expected: { totalAmount: 148984.57, interest: 48984.57 },
        tolerance: 0.2,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "What is the main difference between simple and compound interest?",
        answer:
          "Simple interest is calculated only on the original principal each period. Compound interest adds earned interest back into the balance so future periods calculate interest on the growing total.",
      },
      {
        question:
          "Does quarterly compounding always beat annual compounding at the same nominal rate?",
        answer:
          "Yes, assuming positive interest rates and no additional fees. More frequent compounding reinvests earned interest sooner, raising the effective annual rate (for example, 8% nominal compounded quarterly equals 8.243% effective per year).",
      },
    ],
    contentMarkdown: `## Introduction

**Compound interest** means interest is calculated on your original principal **plus** any interest already earned in previous periods. Over short timeframes it looks similar to simple interest; over many years, the curve accelerates because each period starts from a slightly larger base.

Educational note: This guide explains mathematical formulas and concepts only. It does not constitute financial, investment, tax, or legal advice. Verify exact interest rules, compounding intervals, and tax treatment with your financial institution or a qualified advisor.

Try your own numbers instantly using the verified [Compound Interest Calculator](https://dhiraj.app/tools/compound-interest-calculator) on Dhiraj.app.

## The Compound Interest Formula

\`\`\`text
A = P × (1 + r / n)^(n × t)
Compound Interest = A - P

Where:
  A = Final maturity amount
  P = Starting principal
  r = Annual nominal interest rate (as a decimal, e.g. 8% = 0.08)
  n = Number of compounding periods per year (1, 2, 4, or 12)
  t = Time in years
\`\`\`

## Comparing Compounding Frequency (₹1,00,000 at 8% for 5 Years)

Let us hold the principal (**₹1,00,000**), nominal annual rate (**8%**), and duration (**5 years**) constant while changing only how often interest compounds:

| Compounding Schedule | \`n\` | Total Amount | Total Interest Earned |
| --- | --- | --- | --- |
| Simple Interest (no compounding) | — | ₹1,40,000.00 | ₹40,000.00 |
| Annual compounding | 1 | ₹1,46,932.81 | ₹46,932.81 |
| Quarterly compounding | 4 | ₹1,48,594.74 | ₹48,594.74 |
| Monthly compounding | 12 | ₹1,48,984.57 | ₹48,984.57 |

Just by compounding annually rather than linearly, the same ₹1,00,000 produces **₹6,932.81** more interest over five years. Shifting from annual to quarterly compounding adds another **₹1,661.93**.

## Effective Annual Rate (EAR)

Because nominal rates hide compounding frequency, comparing two accounts requires the **Effective Annual Rate (EAR)**:

\`\`\`text
EAR = (1 + r / n)^n - 1
\`\`\`

For **8% nominal compounded quarterly** (\`r = 0.08\`, \`n = 4\`):

1. \`0.08 / 4 = 0.02\`
2. \`(1.02)^4 = 1.08243216\`
3. \`EAR = 0.08243216 = 8.243%\`

If one institution advertises 8% compounded quarterly and another advertises 8.15% compounded annually, the quarterly option grows slightly faster mathematically (before taxes and fees).

## Common Mistakes

- **Mixing decimal rates and percentages:** Writing \`1 + 8/4\` instead of \`1 + 0.08/4\` produces wildly unrealistic figures.
- **Ignoring compounding frequency in loan APRs:** Compounding works against borrowers just as strongly as it works for savers.
- **Forgetting taxes and inflation:** Gross compound growth is not real purchasing-power growth. Taxes deducted annually reduce the balance available to compound next year.

## Explore Further with Dhiraj.app

Run custom principal, rate, tenure, and compounding combinations in the [Compound Interest Calculator](https://dhiraj.app/tools/compound-interest-calculator), and compare linear returns in the [Simple Interest Calculator](https://dhiraj.app/tools/simple-interest-calculator).

## Conclusion

Compound interest is straightforward multiplication applied repeatedly. Checking both the nominal rate and the compounding frequency — ideally through the Effective Annual Rate — gives you an accurate baseline whenever you read deposit terms, loan disclosures, or long-term growth math.`,
  },
  {
    slug: "how-to-calculate-percentage",
    routePrefix: "guides",
    title: "How to Calculate Percentage: Everyday Formulas and Worked Examples",
    seoTitle: "How to Calculate Percentage: Easy Formulas | Dhiraj.blog",
    metaDescription:
      "Master everyday percentage math: finding X% of Y, percent of a total, percentage increase/decrease, reverse discounts, and percentage points versus percent change.",
    excerpt:
      "A plain-language reference covering the four percentage formulas you actually need for shopping discounts, exam scores, salaries, and business metrics.",
    categorySlug: "everyday-productivity",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "percentage-calculator",
    toolSlugs: ["percentage-calculator", "discount-calculator", "marks-calculator"],
    tags: ["Percentages", "Everyday Math", "Discounts", "Productivity"],
    isHighImpact: false,
    furtherReadingSlugs: [
      "salary-calculations-explained",
      "gpa-cgpa-and-percentage-explained",
      "compound-interest-explained",
    ],
    calculationChecks: [
      {
        type: "percentage",
        label: "18% of 2500 and after increase/decrease",
        inputs: { value: 2500, percent: 18 },
        expected: { percentOf: 450, afterIncrease: 2950, afterDecrease: 2050 },
        tolerance: 0.01,
      },
      {
        type: "percentage",
        label: "Percentage change from 800 to 920",
        inputs: { oldValue: 800, newValue: 920 },
        expected: { changePercent: 15, difference: 120 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question:
          "Why does increasing by 20% and then decreasing by 20% not return to the original number?",
        answer:
          "Because the second percentage applies to the larger base. On 100, +20% gives 120; then -20% of 120 subtracts 24, leaving 96 — a net drop of 4%.",
      },
      {
        question: "What is the difference between percentage points and percent change?",
        answer:
          "If a rate moves from 10% to 12%, that is an increase of 2 percentage points, but a 20% relative increase (because 2 ÷ 10 = 0.20).",
      },
    ],
    contentMarkdown: `## Introduction

The word *percent* literally means **per hundred**. Whether you are checking an exam score, verifying a bill discount, or evaluating a salary revision, almost every everyday percentage problem maps to one of four simple formulas.

Check any calculation instantly with the [Percentage Calculator](https://dhiraj.app/tools/percentage-calculator) on Dhiraj.app.

## The Four Essential Percentage Formulas

### 1. Finding X% of a Number

\`\`\`text
Result = (X ÷ 100) × Value
\`\`\`

**Example:** Calculate **18% of 2,500**: \`(18 ÷ 100) × 2500 = 0.18 × 2500 = 450\`. Adding 18% yields **2,950**; subtracting 18% yields **2,050**.

### 2. Finding What Percent A Is of B

\`\`\`text
Percentage = (A ÷ B) × 100
\`\`\`

**Example:** A student scores **426 marks out of 500**: \`(426 ÷ 500) × 100 = 85.2%\`. You can also tally multiple subjects using the [Marks & Subject Average Calculator](https://dhiraj.app/tools/marks-calculator).

### 3. Percentage Increase or Decrease

\`\`\`text
Percent Change = ((New Value - Old Value) ÷ Old Value) × 100
\`\`\`

**Example:** Monthly rent rises from **₹800** to **₹920** (or monthly subscription units): \`((920 - 800) ÷ 800) × 100 = (120 ÷ 800) × 100 = +15%\`. Always divide by the **original (old) value**, never the new value.

### 4. Reversing a Percentage Increase (Finding Original Price)

Suppose a final total **₹1,180** already includes **18% GST**. A common mistake is subtracting 18% from ₹1,180 (which gives ₹967.60 — wrong!). Instead, divide by \`1 + rate\`:

\`\`\`text
Original Amount = Final Total ÷ (1 + 0.18) = 1180 ÷ 1.18 = ₹1,000
\`\`\`

## Quick Mental Math Shortcuts

- **10%:** Shift the decimal point one place left (\`10% of 2,500 = 250\`).
- **5%:** Take half of 10% (\`125\`).
- **1%:** Shift the decimal point two places left (\`25\`).
- **Build 18% quickly:** \`20% (500) - 2% (50) = 450\`.
- **Symmetry trick:** \`X% of Y = Y% of X\`. Finding \`16% of 25\` is annoying, but \`25% of 16\` is instantly **4**!

## Common Mistakes

- **Adding sequential discounts directly:** A "30% + 20% off" sale is NOT 50% off. On ₹1,000, 30% off leaves ₹700; 20% off ₹700 subtracts ₹140, leaving ₹560 — an effective **44%** discount. Verify layered discounts with the [Discount Calculator](https://dhiraj.app/tools/discount-calculator).
- **Confusing percentage points with percent change:** Going from 5% to 7% is **+2 percentage points**, which is a **+40%** relative jump.
- **Using the wrong denominator:** Always confirm what represents the 100% baseline before dividing.

## Conclusion

Percentages become effortless once you always identify the **base value (100%)** first. Bookmark the [Percentage Calculator](https://dhiraj.app/tools/percentage-calculator) when you need fast, error-free answers for change, increases, and proportions.`,
  },
  {
    slug: "how-to-calculate-working-days",
    routePrefix: "productivity",
    title: "How to Calculate Working Days: Weekends, Holidays, and Deadlines",
    seoTitle: "How to Calculate Working Days Correctly | Dhiraj.blog",
    metaDescription:
      "Understand working days versus calendar days, how inclusive counting works, and how custom weekends and public holidays change project and notice-period dates.",
    excerpt:
      "Learn the exact difference between calendar days and business days so your project timelines, SLA promises, and notice periods never miss a holiday.",
    categorySlug: "everyday-productivity",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "working-days-calculator",
    toolSlugs: [
      "working-days-calculator",
      "notice-period-calculator",
      "project-duration-calculator",
    ],
    tags: ["Working Days", "Project Planning", "Office Productivity"],
    isHighImpact: false,
    furtherReadingSlugs: ["date-difference-calculations-explained", "time-calculations-explained"],
    calculationChecks: [
      {
        type: "working_days",
        label: "2026-01-01 to 2026-01-15 with 2026-01-01 holiday (Sat/Sun weekend)",
        inputs: {
          startISO: "2026-01-01",
          endISO: "2026-01-15",
          holidaysISO: ["2026-01-01"],
          weekendDays: [0, 6],
        },
        expected: { calendarDays: 15, workingDays: 10 },
        tolerance: 0,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "Are Saturdays always excluded from working days?",
        answer:
          "No. Many Indian offices, banks, and schools operate on alternating Saturdays or six-day weeks. Always specify whether your team uses Sunday-only, Sat/Sun, or 2nd/4th Saturday rules.",
      },
      {
        question: "Should the start date be counted in a working-days calculation?",
        answer:
          "For inclusive task schedules (e.g. a 5-day sprint starting Monday), Monday is Day 1 and Friday is Day 5. For '5 business days from today', the clock typically starts the next business day. Confirm which convention applies.",
      },
    ],
    contentMarkdown: `## Introduction

Promising a deliverable in "10 days" means two very different things depending on whether you mean **calendar days** or **working days**. Calendar days count every square on the calendar; working days (also called business days) subtract weekends and applicable public holidays.

Count exact working days with custom weekends and holiday exclusions in the [Working & Business Days Calculator](https://dhiraj.app/tools/working-days-calculator).

## Step-by-Step Worked Example

Consider the date range **1 January 2026 through 15 January 2026** (inclusive), assuming a standard **Saturday–Sunday weekend** and **1 January 2026** as a company holiday:

1. **Count calendar days (inclusive):** 15 calendar days (Jan 1 to Jan 15).
2. **Identify weekends:** Jan 3–4 (Sat–Sun) and Jan 10–11 (Sat–Sun) = **4 weekend days**.
3. **Subtract public holidays falling on weekdays:** Jan 1 (Thursday) = **1 holiday**. (Note: holidays falling on a weekend must NOT be subtracted twice!)
4. **Remaining working days:** \`15 - 4 - 1 = 10 working days\`.

## Avoiding the Double-Subtraction Trap

Suppose a regional festival falls on a **Sunday** during a Monday–Friday workweek. Because Sunday is already excluded as a weekend day, subtracting it again as a holiday undercounts working days by one. Always verify each holiday's day of the week before removing it.

## Common Workplace Scenarios

- **Notice period dates:** Some employment contracts state notice periods in **calendar days** (e.g. 60 calendar days), while others count working days. Verify exact last working day logic using the [Notice Period Calculator](https://dhiraj.app/tools/notice-period-calculator).
- **Project schedules & buffers:** Add a contingency buffer on top of net working days when coordinating across teams with different regional holiday lists using the [Project Duration Calculator](https://dhiraj.app/tools/project-duration-calculator).
- **Invoice payment terms:** Standard \`Net 30\` terms usually mean 30 calendar days from invoice date, adjusted forward if the due date lands on a bank holiday.

## Common Mistakes

- **Assuming every country shares Saturday–Sunday weekends:** Global teams may observe Friday–Saturday weekends or six-day schedules.
- **Mixing inclusive and exclusive end dates:** Confirm whether "from Monday to Friday" counts 4 elapsed intervals or 5 active working days.
- **Ignoring optional/restricted holidays:** If half the team takes an optional holiday, treat capacity as partial rather than zero or full.

## Conclusion

Always state your weekend rule, holiday calendar, and inclusive/exclusive convention when publishing deadlines. Double-checking timelines with the [Working & Business Days Calculator](https://dhiraj.app/tools/working-days-calculator) prevents avoidable scheduling friction across teams and clients.`,
  },
  {
    slug: "date-difference-calculations-explained",
    routePrefix: "productivity",
    title: "Date Difference Calculations Explained: Leap Years, Months, and Days",
    seoTitle: "Date Difference Calculations Explained | Dhiraj.blog",
    metaDescription:
      "Learn how exact date-difference calculations handle 28/29/30/31-day months, leap years, and calendar borrowing without off-by-one mistakes.",
    excerpt:
      "Why subtracting dates is trickier than subtracting numbers — and how calendar calculators accurately handle leap years, Feb 29, and varying month lengths.",
    categorySlug: "everyday-productivity",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "date-difference-calculator",
    toolSlugs: ["date-difference-calculator", "age-calculator", "date-add-subtract-calculator"],
    tags: ["Date Math", "Leap Years", "Calendar Calculations"],
    isHighImpact: false,
    furtherReadingSlugs: ["how-to-calculate-working-days", "time-calculations-explained"],
    calculationChecks: [
      {
        type: "date_difference",
        label: "Days between 2025-01-01 and 2026-01-01",
        inputs: { startISO: "2025-01-01", endISO: "2026-01-01" },
        expected: { totalDays: 365, totalWeeks: 52.14 },
        tolerance: 0.01,
      },
      {
        type: "date_difference",
        label: "Leap year span 2024-01-01 to 2025-01-01",
        inputs: { startISO: "2024-01-01", endISO: "2025-01-01" },
        expected: { totalDays: 366 },
        tolerance: 0,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "What is the exact rule for a leap year?",
        answer:
          "A year is a leap year if it is divisible by 4, except century years (like 1900) which must also be divisible by 400 (so 2000 and 2024 are leap years, while 1900 and 2100 are not).",
      },
      {
        question: "Why does timezone or daylight saving time break naive millisecond subtraction?",
        answer:
          "Local days during daylight saving transitions last 23 or 25 hours instead of 24. Using UTC calendar dates avoids losing or gaining an hour and introducing off-by-one day errors.",
      },
    ],
    contentMarkdown: `## Introduction

Subtracting two numbers is always exact. Subtracting two calendar dates is surprisingly nuanced because months vary between **28, 29, 30, and 31 days**, years shift between **365 and 366 days**, and local time zones can contain daylight-saving shifts.

Run exact calendar durations using the [Date Difference Calculator](https://dhiraj.app/tools/date-difference-calculator) on Dhiraj.app.

## Why Total Days Is Exact While "Months" Needs Borrowing

Between **1 January 2025** and **1 January 2026**, there are **365 exact days** (52.14 weeks). Between **1 January 2024** and **1 January 2025**, there are **366 days** because 2024 is a leap year containing 29 February.

When expressing a gap as **Years, Months, Days**, calculators borrow from the previous calendar month whenever \`endDay < startDay\`:

1. **Compute raw differences:** \`years = endY - startY\`, \`months = endM - startM\`, \`days = endD - startD\`.
2. **If days < 0:** Decrement \`months\` by 1 and add the exact number of days in the month immediately preceding the end date.
3. **If months < 0:** Decrement \`years\` by 1 and add 12 to \`months\`.

## The Gregorian Leap-Year Rule

To avoid drifting out of sync with Earth's orbit, the Gregorian calendar follows a three-part rule:

- Divisible by **4** → leap year (e.g. 2024, 2028)
- **Except** if divisible by **100** → NOT a leap year (e.g. 1900, 2100)
- **Unless** divisible by **400** → leap year (e.g. 2000, 2400)

## Common Mistakes

- **Dividing total days by 30 or 365 for official age eligibility:** Competitive exams and legal forms require exact calendar borrowing, never approximate division. Use the [Age & Birthday Calculator](https://dhiraj.app/tools/age-calculator) for birth-date checks.
- **Ambiguous date formats (\`03/04/2026\`):** In India and the UK this means **3 April**; in the US it means **4 March**. Prefer ISO format (\`YYYY-MM-DD\`) whenever sharing dates online.
- **Using local timestamps for date math:** Converting both dates to UTC midnight guarantees every calendar day equals exactly 86,400,000 milliseconds.

## Conclusion

Clear date math depends on explicit ISO dates, UTC normalization, and real calendar borrowing. Use the [Date Difference Calculator](https://dhiraj.app/tools/date-difference-calculator) or [Date Addition & Subtraction](https://dhiraj.app/tools/date-add-subtract-calculator) whenever precision matters.`,
  },
  {
    slug: "what-is-json",
    routePrefix: "guides",
    title: "What Is JSON? Syntax Rules, Data Types, and Common Errors",
    seoTitle: "What Is JSON? Syntax & Common Errors Explained | Dhiraj.blog",
    metaDescription:
      "Learn what JSON is, why modern web APIs use it, all six valid JSON data types, and how to quickly spot and fix syntax errors.",
    excerpt:
      "A beginner-friendly guide to JavaScript Object Notation (JSON) covering objects, arrays, strict syntax rules, and the top parsing errors developers encounter.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "json-formatter",
    toolSlugs: ["json-formatter", "csv-to-json-converter", "yaml-formatter"],
    tags: ["JSON", "Web APIs", "Developer Basics"],
    isHighImpact: false,
    furtherReadingSlugs: ["json-vs-xml", "base64-explained", "uuid-explained"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "json",
        label: "Valid JSON profile example parses cleanly",
        input: '{"name":"Asha","active":true,"skills":["excel","sql"],"score":92.5}',
        shouldBeValid: true,
      },
      {
        type: "json",
        label: "Trailing comma JSON fails strict parsing",
        input: '{"name":"Asha",}',
        shouldBeValid: false,
      },
    ],
    faqs: [
      {
        question: "Can JSON files include comments like // or /* ... */?",
        answer:
          "No. Standard JSON (RFC 8259) does not allow comments. If you need commented configuration files, consider YAML or JSONC (only when supported by your specific parser).",
      },
      {
        question: "Is it safe to paste private API payloads into online formatters?",
        answer:
          "Never paste live secrets, tokens, or personal customer data into unknown server-side tools. Dhiraj.app's JSON Formatter runs 100% locally in your browser without uploading data.",
      },
    ],
    contentMarkdown: `## Introduction

**JSON (JavaScript Object Notation)** is a lightweight, text-based data format used by websites, mobile apps, and APIs to exchange structured information. Although inspired by JavaScript syntax, JSON is completely language-independent — Python, Java, Go, PHP, C#, and Rust all include built-in JSON parsers.

Format, minify, and validate snippets locally in your browser using the [JSON Formatter & Validator](https://dhiraj.app/tools/json-formatter).

## A Clean JSON Example

\`\`\`json
{
  "name": "Asha",
  "active": true,
  "skills": ["excel", "sql"],
  "score": 92.5,
  "mentor": null
}
\`\`\`

## The Six Valid JSON Value Types

1. **Object:** Key–value pairs wrapped in curly braces \`{ ... }\`.
2. **Array:** Ordered list wrapped in square brackets \`[ ... ]\`.
3. **String:** Text enclosed strictly in **double quotes** \`"hello"\`.
4. **Number:** Integers or decimals (\`42\`, \`92.5\`, \`-7\`).
5. **Boolean:** Lowercase \`true\` or \`false\`.
6. **Null:** Lowercase \`null\` representing an empty/missing value.

JSON does NOT natively support \`undefined\`, functions, \`NaN\`, comments, or dates (dates are normally stored as ISO-8601 strings like \`"2026-12-20"\`).

## Top 5 Common JSON Syntax Errors

- **Single quotes instead of double quotes:** \`{'name': 'Asha'}\` fails every strict parser. Always use double quotes around keys and strings.
- **Unquoted object keys:** \`{ name: "Asha" }\` works in JavaScript, not in JSON.
- **Trailing commas:** Leaving a comma after the last property — \`{"name": "Asha",}\` — causes an immediate parse error.
- **Unescaped newlines or quotes inside strings:** Inside a string value, write \`\\"\` for literal quotes and \`\\n\` for line breaks.
- **Comments left in configuration:** Remove \`//\` and \`/* */\` comments before passing JSON to standard parsers.

## Practical Workflow for Debugging JSON

1. Copy the raw payload into the [JSON Formatter & Validator](https://dhiraj.app/tools/json-formatter) (processed locally with zero uploads).
2. Read the exact line/character error message reported by the validator.
3. Fix missing braces, trailing commas, or stray quotes and click **Format** to inspect nesting visually.
4. For tabular spreadsheets, convert rows seamlessly with the [CSV ↔ JSON Converter](https://dhiraj.app/tools/csv-to-json-converter).

## Conclusion

JSON dominates modern software because it strikes a practical balance: easy for humans to read, strict enough for machines to parse reliably. Learning its six data types and five syntax traps eliminates most API integration headaches.`,
  },
  {
    slug: "json-vs-xml",
    routePrefix: "technology",
    title: "JSON vs XML: Key Differences, Examples, and When to Use Each",
    seoTitle: "JSON vs XML: Complete Comparison | Dhiraj.blog",
    metaDescription:
      "Compare JSON and XML side by side across readability, payload size, schemas, namespaces, and real-world API or document use cases.",
    excerpt:
      "See the exact same record written in JSON and XML, compare their trade-offs objectively, and choose the right format for APIs, feeds, and enterprise documents.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "xml-formatter",
    toolSlugs: ["json-formatter", "xml-formatter", "yaml-formatter"],
    tags: ["JSON", "XML", "Data Formats", "APIs"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "base64-explained"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "xml",
        label: "Sample book XML is well-formed",
        input: '<book id="101"><title>Everyday Math</title><year>2026</year></book>',
        shouldBeValid: true,
      },
      {
        type: "json",
        label: "Equivalent JSON is valid",
        input: '{"book":{"id":"101","title":"Everyday Math","year":2026}}',
        shouldBeValid: true,
      },
    ],
    faqs: [
      {
        question: "Has JSON completely replaced XML?",
        answer:
          "No. While JSON dominates REST APIs and web apps, XML remains essential in SOAP enterprise systems, banking messages, RSS/Atom feeds, SVG graphics, sitemaps, and office document formats (DOCX/XLSX).",
      },
    ],
    contentMarkdown: `## Introduction

Both **JSON** and **XML** represent structured, hierarchical data as plain text. Choosing between them is not about which format is "better" in general — it is about which trade-offs fit your project.

Validate XML locally in the [XML Formatter & Validator](https://dhiraj.app/tools/xml-formatter) or inspect JSON in the [JSON Formatter & Validator](https://dhiraj.app/tools/json-formatter).

## Same Data Side by Side

**JSON:**

\`\`\`json
{
  "book": {
    "id": "101",
    "title": "Everyday Math",
    "year": 2026
  }
}
\`\`\`

**XML:**

\`\`\`xml
<book id="101">
  <title>Everyday Math</title>
  <year>2026</year>
</book>
\`\`\`

## Key Differences

| Feature | JSON | XML |
| --- | --- | --- |
| Verbosity | Compact; no closing tags | More verbose; repeated closing tags |
| Native types | Strings, numbers, booleans, null, arrays | Text nodes (types added via XSD schema) |
| Attributes | Keys only | Supports attributes alongside elements |
| Comments | Not allowed | Supported (\`<!-- comment -->\`) |
| Namespaces & XSLT | Not built-in | Rich native support |
| Typical use | REST APIs, mobile apps, config | Sitemaps, RSS, SVG, SOAP, invoices |

## When to Choose JSON

Choose **JSON** when building web or mobile REST APIs, browser-side state, lightweight logs, or microservices that benefit from compact payloads and native JavaScript/Python mapping.

## When to Choose XML

Choose **XML** when exchanging formal document-oriented records requiring namespaces, comments, mixed content (text containing inline formatting tags), strict XSD contracts, or compatibility with established standards such as RSS, SVG, and XML sitemaps.

## Common Mistakes

- **Storing arrays inconsistently in XML-to-JSON conversions:** A single XML child element often converts into an object instead of a 1-item array unless the converter follows a schema.
- **Unclosed or mismatched XML tags:** Unlike forgiving HTML browsers, strict XML parsers reject even a single mismatched closing tag.
- **Overlooking character escaping:** XML requires escaping \`&\`, \`<\`, \`>\`, quotes, and apostrophes inside text nodes, whereas JSON escapes double quotes and backslashes inside string values.

## Quick Decision Checklist

Before picking a format for a new integration or file export, verify three practical questions:

1. **Who consumes the output?** Browser apps, mobile clients, and modern REST APIs usually parse JSON directly with zero extra libraries.
2. **Do you need formal document features?** If you need comments, namespaces, mixed inline markup, or strict XSD validation contracts, XML remains the cleaner fit.
3. **How sensitive is payload size?** Over slow mobile networks, JSON avoids repeating closing tag names and typically compresses nicely with gzip or Brotli.

## Conclusion

Use JSON for fast, structured data exchange across modern apps; reach for XML when strict document standards, attributes, comments, or legacy enterprise contracts demand it.`,
  },
  {
    slug: "uuid-explained",
    routePrefix: "technology",
    title: "UUID Explained: How 128-Bit Unique Identifiers Work",
    seoTitle: "UUID v4 Explained: Format & Use Cases | Dhiraj.blog",
    metaDescription:
      "Learn what a UUID is, how to read the 32-hex-character format, why UUID v4 collision risk is negligible, and when to use auto-increment IDs instead.",
    excerpt:
      "Demystify those 36-character strings like 550e8400-e29b-41d4-a716-446655440000: structure, randomness, security caveats, and database trade-offs.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "uuid-generator",
    toolSlugs: ["uuid-generator", "hash-generator"],
    tags: ["UUID", "Databases", "Backend Basics"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "base64-explained", "digital-privacy-basics"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "uuid_v4",
        label: "Sample UUID v4 matches RFC 4122 format",
        input: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        shouldBeValid: true,
      },
      {
        type: "uuid_v4",
        label: "Non-v4 version nibble is rejected",
        input: "f47ac10b-58cc-1372-a567-0e02b2c3d479",
        shouldBeValid: false,
      },
    ],
    faqs: [
      {
        question: "Can two devices accidentally generate the same UUID v4?",
        answer:
          "The theoretical probability is astronomically tiny because UUID v4 uses 122 bits of randomness (over 5.3 × 10^36 possible values), provided the generator uses a cryptographically secure random number source.",
      },
    ],
    contentMarkdown: `## Introduction

A **UUID (Universally Unique Identifier)** is a 128-bit identifier formatted as 32 hexadecimal digits separated by hyphens into five groups (\`8-4-4-4-12\`). Unlike simple counters (\`1, 2, 3...\`), UUIDs allow independent servers, browsers, or offline devices to create unique IDs without asking a central database first.

Generate cryptographically random UUID v4 values locally with the [UUID Generator](https://dhiraj.app/tools/uuid-generator).

## Anatomy of a UUID v4

Look at the example \`f47ac10b-58cc-4372-a567-0e02b2c3d479\`:

- **Total length:** 36 characters (32 hex digits + 4 hyphens).
- **Version digit (\`4\`):** The first digit of the third group identifies **version 4** (random).
- **Variant digit (\`8\`, \`9\`, \`a\`, or \`b\`):** The first digit of the fourth group marks RFC 4122 compliance.
- **Randomness:** The remaining 122 bits come from a secure random generator such as the Web Crypto API.

## UUID vs Auto-Increment Integer IDs

| Consideration | Integer ID (\`1, 2, 3\`) | Random UUID v4 |
| --- | --- | --- |
| Storage size | 4 or 8 bytes | 16 bytes binary (36 bytes as text) |
| Offline / distributed generation | Hard (needs coordination) | Effortless |
| Exposes total record count in URLs | Yes | No |
| Index locality in SQL B-trees | Sequential (fast appends) | Random (can fragment indexes) |

## Common Mistakes

- **Treating a UUID as an authentication secret:** Unpredictability helps avoid casual enumeration, yet UUIDs are identifiers — never skip proper login/authorization checks on API routes.
- **Using \`Math.random()\` instead of Crypto API:** Always use \`crypto.randomUUID()\` or your runtime's cryptographically secure generator.
- **Storing text UUIDs carelessly on huge SQL tables:** Where appropriate, storing binary or indexing carefully keeps database size compact.

## Where UUIDs Shine in Everyday Systems

- **Distributed client-side creation:** Offline-first mobile apps can generate a record ID on the user's phone before reconnecting to the server without risking ID clashes.
- **Request correlation logs:** Attaching one UUID per incoming request makes it easy to trace an error across frontend alerts, API logs, and background jobs.
- **Public-facing URLs and invoices:** Using UUIDs avoids revealing exact customer or order counts to competitors inspecting sequential numbers like \`/orders/1042\`.

## Conclusion

UUID v4 gives modern web apps collision-resistant identifiers without central bottlenecks. Use the [UUID Generator](https://dhiraj.app/tools/uuid-generator) whenever you need clean test IDs, correlation tokens, or database keys.`,
  },
  {
    slug: "base64-explained",
    routePrefix: "technology",
    title: "Base64 Explained: How Binary-to-Text Encoding Works (Not Encryption)",
    seoTitle: "Base64 Explained: Encoding vs Encryption | Dhiraj.blog",
    metaDescription:
      "Understand how Base64 converts UTF-8 bytes into ASCII text, why outputs end in = padding, the ~33% size overhead, and why Base64 is never encryption.",
    excerpt:
      "Step through a real character-to-binary Base64 example, verify UTF-8 output, and learn when Base64 belongs in emails, data URIs, and APIs.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "base64-encoder-decoder",
    toolSlugs: ["base64-encoder-decoder", "url-encoder-decoder", "hash-generator"],
    tags: ["Base64", "Encoding", "Security Basics"],
    isHighImpact: false,
    furtherReadingSlugs: ["digital-privacy-basics", "what-is-json", "uuid-explained"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "base64",
        label: "Encode 'Dhiraj' to RGhpcmFq",
        input: "Dhiraj",
        expected: "RGhpcmFq",
      },
      { type: "base64", label: "Encode 'Hi!' to SGkh", input: "Hi!", expected: "SGkh" },
    ],
    faqs: [
      {
        question: "Does Base64 protect passwords or sensitive data?",
        answer:
          "No. Anyone can decode Base64 in one second without a key. Always use proper password hashing (like Argon2 or scrypt) or authenticated encryption (like AES-GCM / TLS) for secrets.",
      },
    ],
    contentMarkdown: `## Introduction

**Base64** converts arbitrary binary data (bytes) into a safe alphabet of **64 printable ASCII characters** (\`A–Z\`, \`a–z\`, \`0–9\`, \`+\`, and \`/\`, with \`=\` for padding). It exists so binary payloads can travel safely through text-oriented channels such as email attachments, JSON fields, and HTTP headers.

Test UTF-8 safe encoding and decoding locally with the [Base64 Encoder & Decoder](https://dhiraj.app/tools/base64-encoder-decoder).

## How Base64 Transforms Bytes Step by Step

Normal text bytes contain **8 bits** each. Base64 regroups every **3 bytes (24 bits)** into **4 groups of 6 bits** (\`2^6 = 64\` possible characters):

**Example — encoding \`Hi!\`:**

1. ASCII bytes: \`H = 72 (01001000)\`, \`i = 105 (01101001)\`, \`! = 33 (00100001)\`.
2. Join into 24 bits: \`010010000110100100100001\`.
3. Split into four 6-bit chunks: \`010010\` (18 → \`S\`), \`000110\` (6 → \`G\`), \`100100\` (36 → \`k\`), \`100001\` (33 → \`h\`).
4. Result: **\`SGkh\`**.

And encoding **\`Dhiraj\`** yields **\`RGhpcmFq\`**. Whenever the input length is not divisible by 3 bytes, Base64 appends \`=\` or \`==\` padding characters so the output length is a multiple of 4.

## Encoding Overhead (~33%)

Turning every 3 bytes into 4 characters makes data roughly **33% larger** before compression. Embedding giant multi-megabyte photos as inline Base64 data URIs inside HTML or CSS slows page loads and breaks browser caching — keep inline Base64 strictly for tiny icons or small payloads.

## Common Mistakes

- **Confusing Base64 with encryption:** Base64 has NO secret key. Never store credentials, Aadhaar numbers, or private notes "hidden" in Base64.
- **Breaking Unicode (Marathi/Hindi/emoji):** Legacy browser \`btoa()\` fails on non-Latin-1 characters. Always encode strings to UTF-8 bytes first (handled automatically in the [Base64 Encoder & Decoder](https://dhiraj.app/tools/base64-encoder-decoder)).
- **Forgetting URL-safe characters:** Standard \`+\`, \`/\`, and \`=\` have special meanings in query strings; use URL-encoding via the [URL Encoder & Decoder](https://dhiraj.app/tools/url-encoder-decoder) or Base64URL (\`-\`, \`_\`).

## Conclusion

Base64 is a reliable transport wrapper, not a security shield. Use it whenever binary or UTF-8 text must survive strict ASCII protocols, and pair it with HTTPS/encryption whenever confidentiality matters.`,
  },
  {
    slug: "regular-expressions-explained",
    routePrefix: "technology",
    title: "Regular Expressions Explained: Core Patterns, Quantifiers, and Testing",
    seoTitle: "Regular Expressions (Regex) Explained | Dhiraj.blog",
    metaDescription:
      "Learn regular expressions from scratch: anchors, character classes, quantifiers, capture groups, common real-world patterns, and avoiding backtracking traps.",
    excerpt:
      "Decode symbols like ^\\d{4}-\\d{2}-\\d{2}$ with plain-language explanations, verified match examples, and tips for writing readable, safe regex patterns.",
    categorySlug: "technology-explained",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "regex-tester",
    toolSlugs: ["regex-tester", "text-cleanup", "text-diff-tool"],
    tags: ["Regex", "Pattern Matching", "Developer Tools"],
    isHighImpact: false,
    furtherReadingSlugs: ["what-is-json", "json-vs-xml"],
    calculationChecks: [],
    codeChecks: [
      {
        type: "regex",
        label: "ISO date pattern matches 2026-12-20",
        input: "^\\d{4}-\\d{2}-\\d{2}$",
        expected: "2026-12-20",
        shouldBeValid: true,
      },
      {
        type: "regex",
        label: "ISO date pattern rejects 20-12-2026",
        input: "^\\d{4}-\\d{2}-\\d{2}$",
        expected: "20-12-2026",
        shouldBeValid: false,
      },
      {
        type: "regex",
        label: "Indian PIN code matches 411001",
        input: "^[1-9]\\d{5}$",
        expected: "411001",
        shouldBeValid: true,
      },
    ],
    faqs: [
      {
        question: "Why should I anchor validation regexes with ^ and $?",
        answer:
          "Without ^ (start) and $ (end), a pattern like \\d{6} matches anywhere inside a longer string such as 'abc1234567xyz'. Anchoring ensures the entire input matches the rule.",
      },
    ],
    contentMarkdown: `## Introduction

A **regular expression (regex)** is a compact pattern used to search, match, extract, or validate text. Regexes look intimidating until you read them piece by piece from left to right.

Experiment safely with live match highlights and capture groups in the [Regex Tester](https://dhiraj.app/tools/regex-tester).

## Core Building Blocks

| Token | Meaning | Example Match |
| --- | --- | --- |
| \`\\d\` | Any digit \`0–9\` | \`7\` |
| \`\\w\` | Word char (letter, digit, \`_\`) | \`A\`, \`_\` |
| \`\\s\` | Whitespace (space, tab, newline) | \` \` |
| \`.\` | Any character except newline | \`x\` |
| \`^\` / \`$\` | Start / end of string (or line with \`m\`) | anchor |
| \`+\` | One or more | \`\\d+\` matches \`42\` |
| \`*\` | Zero or more | \`a*\` matches \`""\` or \`"aaa"\` |
| \`?\` | Optional (zero or one) | \`colou?r\` matches both spellings |
| \`{n,m}\` | Between \`n\` and \`m\` repetitions | \`\\d{4}\` matches \`2026\` |
| \`(...)\` | Capture group | Extracts sub-matches |

## Reading Real-World Patterns

### ISO Date (\`^\\d{4}-\\d{2}-\\d{2}$\`)
Matches four digits, a hyphen, two digits, a hyphen, and two digits from start to finish — so \`2026-12-20\` matches while \`20-12-2026\` fails. Note: regex alone checks **shape**, not whether February 30 exists on a calendar!

### Indian 6-Digit PIN Code (\`^[1-9]\\d{5}$\`)
Validates that the first digit is \`1–9\` followed by exactly five digits \`0–9\` (matches \`411001\`, rejects \`011001\`).

## Common Mistakes

- **Forgetting to escape dots (\`.\`):** \`dhiraj.blog\` matches \`dhirajXblog\`! Escape literal dots as \`dhiraj\\.blog\`.
- **Overusing regex for HTML or full email RFC validation:** Prefer proper HTML parsers and standard validation libraries rather than giant brittle patterns.
- **Catastrophic backtracking (ReDoS):** Nested quantifiers like \`(a+)+$\` can freeze a server on crafted input. Test edge cases and keep patterns flat and anchored.

## Quick Debugging Workflow

1. **Test one positive and two negative strings:** Confirm your pattern accepts valid input while rejecting extra trailing spaces, wrong length, and unexpected characters.
2. **Use capture groups sparingly:** Wrap only the parts you plan to extract, keeping readability high for future teammates.
3. **Document complex patterns inline:** A one-line comment explaining what each block matches prevents accidental bugs months later.

## Conclusion

Start small, anchor validation patterns, verify both matching and non-matching cases in the [Regex Tester](https://dhiraj.app/tools/regex-tester), and combine regex shape checks with real semantic validation (like date parsing).`,
  },
  {
    slug: "pdf-file-format-explained",
    routePrefix: "documents",
    title: "PDF File Format Explained: Structure, Fonts, Compression, and Privacy",
    seoTitle: "PDF File Format Explained Clearly | Dhiraj.blog",
    metaDescription:
      "Learn how PDF files keep layouts identical on every device, the difference between vector text and scanned PDFs, and how local browser PDF tools protect privacy.",
    excerpt:
      "Why PDFs look the same on Windows, macOS, and phones, why some PDFs stay tiny while scanned copies swell to megabytes, and how to handle them safely.",
    categorySlug: "digital-documents",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "pdf-merge",
    toolSlugs: ["pdf-merge", "pdf-split", "pdf-compressor", "image-to-pdf"],
    tags: ["PDF", "Digital Documents", "File Privacy"],
    isHighImpact: false,
    furtherReadingSlugs: ["image-compression-explained", "digital-privacy-basics"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "Why is a 10-page invoice PDF only 80 KB while a 10-page scan is 12 MB?",
        answer:
          "Digital invoices store lightweight vector text coordinates and fonts. Scanned PDFs embed full-page photographs inside the PDF container, which consume far more bytes.",
      },
      {
        question: "Does Dhiraj.app upload my PDFs to merge, split, or compress them?",
        answer:
          "No. Dhiraj.app PDF tools process documents locally inside your browser using pdf-lib and a self-hosted PDF.js worker, keeping files on your own device.",
      },
    ],
    contentMarkdown: `## Introduction

Unlike plain text or Word files that reflow when fonts or screen sizes change, a **PDF (Portable Document Format)** acts like digital paper. It stores exact page coordinates, embedded fonts, vector lines, and images so a document prints and renders consistently on laptops, phones, and office printers.

Handle everyday PDF tasks locally without uploading files using [PDF Merge](https://dhiraj.app/tools/pdf-merge), [PDF Split](https://dhiraj.app/tools/pdf-split), and [PDF Compression](https://dhiraj.app/tools/pdf-compressor).

## Inside a PDF Document

Think of a PDF as a structured container holding four main layers:

1. **Page tree & dimensions:** Defines each page's exact width, height (e.g. A4 = \`210 × 297 mm\`), and rotation flag (\`0°\`, \`90°\`, \`180°\`, \`270°\`).
2. **Text & vector streams:** Crisp mathematically defined letters, tables, lines, and logos that remain sharp at any zoom level.
3. **Raster images:** Embedded JPEG or compressed bitmap graphics (photos, signatures, stamps, or full scanned pages).
4. **Metadata & cross-reference table:** Author fields, PDF version, and byte offsets allowing viewers to jump straight to page 50 without reading pages 1–49.

## Digital vs Scanned PDFs

- **Digitally exported PDF:** Selectable, searchable text; usually small; stays razor-sharp when zoomed.
- **Scanned (image-only) PDF:** Photos wrapped inside PDF pages; cannot select text unless OCR is run separately; file size depends heavily on scan DPI and JPEG quality.

## Lossless Optimization vs Raster Compression

- **Lossless stream optimization** rewrites unused metadata and object streams without degrading text clarity — best for text-heavy resumes and reports.
- **Raster compression** converts pages into lower-resolution images to meet strict upload portals (e.g. 200 KB form limits), trading away selectable text. Keep an original backup before compressing aggressively.

## Common Mistakes

- **Uploading sensitive IDs or bank statements to random free converters:** Always prefer local browser-only tools whenever handling personal records.
- **Over-compressing official proofs:** Shrinking a scanned certificate too far blurs fine serial numbers and stamps.
- **Deleting originals before checking rotated/extracted output:** Always keep an untouched source copy until submission succeeds.

## Conclusion

Once you know whether a PDF holds vector text or embedded page photos, choosing whether to optimize losslessly, rotate, extract pages, or convert via [Image to PDF](https://dhiraj.app/tools/image-to-pdf) becomes clear and predictable.`,
  },
];
