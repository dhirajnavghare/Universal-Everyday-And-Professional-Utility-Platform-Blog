import type { SeedGuide } from "../types";

export const FINANCE_TOOL_GUIDES: SeedGuide[] = [
  {
    slug: "expense-splitter-guide",
    routePrefix: "finance",
    guideKind: "tool",
    title: "Expense Splitter Guide: Settle Group Trips & Shared Flats Fairly",
    seoTitle: "Expense Splitter Guide: Minimum Group Settlements | Dhiraj.blog",
    metaDescription:
      "Track who paid what across a group trip or shared flat and compute exact minimum settlement transfers so everyone squares up cleanly.",
    excerpt:
      "Replace tangled group spreadsheets and circular IOUs with a clear balance sheet showing the fewest possible UPI or bank transfers.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "expense-splitter",
    toolSlugs: ["expense-splitter", "bill-splitter", "monthly-budget-planner"],
    tags: ["Expense Split", "Group Trips", "Flatmates", "Personal Finance"],
    isHighImpact: true,
    furtherReadingSlugs: ["bill-splitter-and-tip-guide", "budgeting-fundamentals-50-30-20"],
    calculationChecks: [],
    codeChecks: [],
    faqs: [
      {
        question: "How does minimum-transfer settlement work?",
        answer:
          "Each person's net balance equals (Total Paid − Fair Share). Instead of everyone paying everyone else per bill, greedy settlement pairs the largest creditor with the largest debtor to clear balances in the fewest transfers.",
      },
      {
        question: "Can one bill split among only some participants?",
        answer:
          "Keep shared group expenses separate from personal purchases — only record items genuinely shared by the listed members.",
      },
      {
        question: "Does this replace a formal accounting ledger?",
        answer:
          "No — it is an everyday mathematical settlement helper for friends, trips, and roommates.",
      },
    ],
    contentMarkdown: `## Introduction

After a weekend trip or a month sharing a flat, everyone has paid different bills: hotels on one card, fuel on another, groceries in cash. Reimbursing each receipt individually creates a confusing web of back-and-forth payments.

The [Expense Splitter on Dhiraj.app](https://dhiraj.app/tools/expense-splitter) tracks who paid what and computes exact **minimum settlement transfers**.

> *Educational note:* This guide explains mathematical balance-splitting only and does not constitute financial, investment, tax, or legal advice. Keep original receipts for shared household or travel expenses.

## Worked Net-Balance Example (3 Friends)

Total shared trip spend: **₹9,000** → equal share **₹3,000 each**.

| Person | Total Paid | Fair Share | Net Balance |
| --- | --- | --- | --- |
| A | ₹6,000 | ₹3,000 | **+₹3,000** (receives) |
| B | ₹2,000 | ₹3,000 | **−₹1,000** (owes) |
| C | ₹1,000 | ₹3,000 | **−₹2,000** (owes) |

Instead of six pairwise transfers, **two transfers settle everything**: B pays A ₹1,000, and C pays A ₹2,000. Note the sum of all net balances always equals **₹0**.

## How to Use the Dhiraj.app Expense Splitter

1. Open [Expense Splitter](https://dhiraj.app/tools/expense-splitter).
2. Add participant names.
3. Log each shared expense with its amount and who paid.
4. Review the net balances and follow the minimal list of settlement transfers.

## Common Mistakes

- **Mixing one-off dinner splits with multi-day ledgers:** For one receipt at a table, use [Bill Splitter](https://dhiraj.app/tools/bill-splitter).
- **Forgetting small cash tips or tolls:** Small unlogged items silently skew totals over a long trip.
- **Skipping receipt photos:** Snap quick receipt images during the trip to avoid memory disputes later.

## Fair Handling of Partial Participation

If one traveler skips a paid adventure activity or arrives a day late, record that expense as a separate group line involving only the participants who shared it rather than forcing an unfair even split across everyone.

## Conclusion

Clear net balances keep friendships stress-free after every shared trip or month of rent. Settle cleanly with the [Expense Splitter](https://dhiraj.app/tools/expense-splitter).`,
  },
  {
    slug: "profit-margin-and-markup-guide",
    routePrefix: "finance",
    guideKind: "tool",
    title: "Profit, Margin & Markup Explained: Never Confuse the Two Percentages",
    seoTitle: "Profit Margin vs Markup Formula Guide | Dhiraj.blog",
    metaDescription:
      "Learn the exact difference between profit margin (% of selling price) and markup (% of cost) with verified examples so you never underprice products.",
    excerpt:
      "A 25% markup is only a 20% profit margin — confusing the two quietly erodes small-business profits on every single sale.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "profit-margin-calculator",
    toolSlugs: ["profit-margin-calculator", "break-even-calculator", "discount-calculator"],
    tags: ["Profit Margin", "Markup", "Pricing", "Small Business"],
    isHighImpact: true,
    furtherReadingSlugs: ["break-even-calculator-guide", "discount-calculator-guide"],
    calculationChecks: [
      {
        type: "profit_margin",
        label: "Cost 800 sold for 1000 yields 20% margin and 25% markup",
        inputs: { cost: 800, revenue: 1000 },
        expected: { profit: 200, marginPercent: 20, markupPercent: 25 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "What is the main difference between margin and markup?",
        answer:
          "Margin divides gross profit by selling price (revenue). Markup divides gross profit by unit cost. Because selling price is higher than cost on profitable items, margin % is always lower than markup %.",
      },
      {
        question: "What markup gives a 50% gross margin?",
        answer:
          "A 100% markup (doubling the cost) gives a 50% margin. For example, cost ₹500 sold at ₹1,000 = ₹500 profit ÷ ₹1,000 revenue = 50% margin.",
      },
      {
        question: "Can gross margin exceed 100%?",
        answer:
          "No, not when cost is positive — profit cannot exceed 100% of revenue. Markup, however, can exceed 100% easily.",
      },
    ],
    contentMarkdown: `## Introduction

Mixing up **markup** and **profit margin** is one of the costliest pricing errors in retail, e-commerce, and freelancing. Marking a product up by 25% and then offering a "25% clearance discount" does *not* break even — it loses money on every unit sold!

The [Profit, Margin & Markup Calculator on Dhiraj.app](https://dhiraj.app/tools/profit-margin-calculator) computes gross profit, margin %, and equivalent markup % simultaneously.

> *Educational note:* This guide covers pure pricing mathematics only and does not constitute financial, tax, or business advisory advice. Consult a qualified accountant for GST, overhead allocation, and tax-filing treatment.

## The Two Formulas Side by Side

- **Gross Profit** = \`Selling Price (Revenue) − Cost\`
- **Profit Margin (%)** = \`(Gross Profit ÷ Revenue) × 100\`
- **Markup (%)** = \`(Gross Profit ÷ Cost) × 100\`

### Verified Worked Example

An item costs **₹800** and sells for **₹1,000**:

| Metric | Formula | Value |
| --- | --- | --- |
| Gross Profit | \`1,000 − 800\` | **₹200** |
| **Profit Margin** | \`200 ÷ 1,000 × 100\` | **20.00%** |
| **Markup** | \`200 ÷ 800 × 100\` | **25.00%** |

Notice what happens if you give a **25% discount** off ₹1,000: selling price drops to **₹750** — a **₹50 loss** below cost!

## How to Use the Dhiraj.app Profit, Margin & Markup Calculator

1. Open [Profit, Margin & Markup Calculator](https://dhiraj.app/tools/profit-margin-calculator).
2. Enter your **cost** per unit (including direct packaging or shipping if relevant).
3. Enter your **selling price / revenue**.
4. Read gross profit, margin %, and markup % instantly before approving discounts or marketplace fees.

## Common Mistakes

- **Omitting payment gateway, packaging, or return costs:** Gross margin drops sharply once marketplace commissions apply.
- **Confusing gross margin with net profit margin:** Fixed overheads (rent, salaries, software) still subtract below gross profit.
- **Discounting blindly by your markup percentage:** Check final post-discount price first in [Discount Calculator](https://dhiraj.app/tools/discount-calculator).

## Quick Margin-to-Markup Reference

A **20% margin** requires a **25% markup**; a **25% margin** requires a **33.3% markup**; and a **50% margin** requires a **100% markup**. Keep this asymmetry pinned whenever negotiating wholesale distributor rates or seasonal marketplace coupons so promotions stay genuinely profitable.

## Conclusion

Knowing both margin and markup prevents accidental underpricing before discounts hit your bottom line. Verify every product price in the [Profit, Margin & Markup Calculator](https://dhiraj.app/tools/profit-margin-calculator).`,
  },
  {
    slug: "break-even-calculator-guide",
    routePrefix: "finance",
    guideKind: "tool",
    title: "Break-Even Calculator Guide: Units Needed to Cover Fixed & Variable Costs",
    seoTitle: "Break-Even Calculator: Units & Revenue Formula | Dhiraj.blog",
    metaDescription:
      "Calculate contribution margin, exact break-even units (rounded up), and required revenue to cover fixed overheads and variable costs per unit.",
    excerpt:
      "Test whether a product price, event ticket, or side business is mathematically viable before committing upfront rent or inventory cash.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "break-even-calculator",
    toolSlugs: ["break-even-calculator", "profit-margin-calculator", "freelance-project-estimator"],
    tags: ["Break-Even", "Unit Economics", "Small Business", "Pricing"],
    isHighImpact: true,
    furtherReadingSlugs: ["profit-margin-and-markup-guide", "hourly-rate-calculator-guide"],
    calculationChecks: [
      {
        type: "break_even",
        label: "120,000 fixed, 500 price, 300 variable => 600 units",
        inputs: { fixedCosts: 120000, pricePerUnit: 500, variableCostPerUnit: 300 },
        expected: { contributionPerUnit: 200, breakEvenUnits: 600, breakEvenRevenue: 300000 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "What is contribution margin per unit?",
        answer:
          "Selling Price per Unit minus Variable Cost per Unit. It represents the cash each sale contributes toward paying off fixed overhead.",
      },
      {
        question: "Why must break-even units round UP instead of down?",
        answer:
          "You cannot sell 0.4 of a product. If exact break-even is 120.2 units, selling 120 units still leaves a small loss; unit 121 reaches full break-even.",
      },
      {
        question: "What happens if variable cost exceeds selling price?",
        answer:
          "Contribution margin becomes negative — selling more units loses more money and break-even is mathematically impossible without raising price or cutting cost.",
      },
    ],
    contentMarkdown: `## Introduction

Before signing a shop lease, printing 500 books, or booking a workshop venue, one honest question protects your savings: **how many units must I sell simply to stop losing money?**

The [Break-Even Calculator on Dhiraj.app](https://dhiraj.app/tools/break-even-calculator) computes contribution per unit, exact break-even units, and break-even revenue from your fixed costs, selling price, and variable cost.

> *Educational note:* This guide explains cost-volume-profit mathematics only and does not constitute financial, investment, tax, or legal advice. Model demand conservatively and verify tax/overhead rules with an accountant.

## The Break-Even Formula

1. **Contribution per Unit** = \`Selling Price − Variable Cost per Unit\`
2. **Break-Even Units** = \`ceil( Fixed Costs ÷ Contribution per Unit )\`
3. **Break-Even Revenue** = \`Break-Even Units × Selling Price\`

### Worked Example

A small batch studio has **₹1,20,000** in monthly fixed costs (rent, software, salaries), sells each item for **₹500**, and spends **₹300** in variable cost (materials + shipping) per item:

- Contribution per unit: \`₹500 − ₹300 = ₹200\`
- Break-even units: \`₹1,20,000 ÷ ₹200 = 600 units\`
- Break-even revenue: \`600 × ₹500 = ₹3,00,000\`

Every unit sold *beyond* 600 adds **₹200** toward operating profit (before taxes).

## How to Use the Dhiraj.app Break-Even Calculator

1. Open [Break-Even Calculator](https://dhiraj.app/tools/break-even-calculator).
2. Enter total **fixed costs** for the period (rent, insurance, base salaries, subscriptions).
3. Enter your **selling price per unit** and **variable cost per unit**.
4. Test realistic scenarios: what if you raise price by 10% or cut shipping costs by ₹30?

## Common Mistakes

- **Forgetting founder time or customer acquisition cost:** Leaving ad spend out of variable costs paints a dangerously rosy picture.
- **Confusing break-even with "good profit":** Break-even simply means zero loss — build target profit on top afterward.
- **Assuming capacity is unlimited:** Confirm you can actually produce and ship 600 units a month.

## Sensitivity Check Before Launching

Run three break-even cases — conservative price, expected price, and rising raw-material cost — so you understand how fragile your margin is before signing long leases or bulk supplier orders.

## Conclusion

Simple unit economics turn risky guesses into testable numbers. Run every new product or event through the [Break-Even Calculator](https://dhiraj.app/tools/break-even-calculator) before spending upfront capital.`,
  },
  {
    slug: "electricity-bill-estimator-guide",
    routePrefix: "finance",
    guideKind: "tool",
    title: "Electricity Bill Estimator Guide: Watts, kWh Units, and Appliance Costs",
    seoTitle: "Electricity Bill Estimator: kWh & Appliance Cost | Dhiraj.blog",
    metaDescription:
      "Convert appliance wattage and daily runtime hours into monthly kWh electricity units and estimated cost to spot heavy household power drains.",
    excerpt:
      "Understand exactly how 1,500 W appliances translate into electricity bill units (kWh) across ACs, geysers, fridges, fans, and PCs.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "electricity-bill-estimator",
    toolSlugs: ["electricity-bill-estimator", "monthly-budget-planner", "unit-converter"],
    tags: ["Electricity Bill", "kWh", "Household Budget", "Energy"],
    isHighImpact: true,
    furtherReadingSlugs: ["budgeting-fundamentals-50-30-20", "fuel-cost-calculator-guide"],
    calculationChecks: [
      {
        type: "electricity_bill",
        label: "1500W appliance x 4 hrs/day x 30 days @ 8/kWh = 180 kWh, ₹1440",
        inputs: { watts: 1500, hoursPerDay: 4, days: 30, ratePerKwh: 8 },
        expected: { kwh: 180, cost: 1440 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "What is 1 electricity 'unit' on an Indian power bill?",
        answer:
          "1 unit equals 1 kilowatt-hour (kWh) — running a 1,000-watt appliance continuously for 1 hour (or a 100-watt fan/TV for 10 hours).",
      },
      {
        question: "Why does my actual bill differ from a flat ₹/kWh estimate?",
        answer:
          "Most utilities use tiered slab tariffs (higher rates after 100/200/400 units) plus fixed meter charges, fuel-adjustment surcharges, and taxes. Inverter ACs and fridges also cycle compressors on and off rather than running at full nameplate watts continuously.",
      },
      {
        question: "Where do I find an appliance's wattage?",
        answer:
          "Check the rating label on the back/side of the device, the user manual, or the manufacturer's spec sheet.",
      },
    ],
    contentMarkdown: `## Introduction

Electricity bills often jump suddenly during peak summer or winter, leaving households guessing whether the culprit is the air conditioner, water heater, refrigerator, or desktop PC. Converting nameplate **watts** into monthly **kWh units** pinpoints the real energy hogs immediately.

The [Electricity Bill Estimator on Dhiraj.app](https://dhiraj.app/tools/electricity-bill-estimator) estimates monthly consumption (kWh) and cost across your household appliances.

> *Educational note:* Estimates illustrate appliance consumption math only and do not constitute billing guarantees or financial advice. Official utility bills include slab tariffs, fixed demand charges, duty, and variable compressor duty cycles.

## The kWh Unit Formula

\`Monthly Units (kWh) = (Watts × Hours per Day × Days) ÷ 1,000\`
\`Estimated Cost = Monthly Units × Rate per kWh\`

### Verified Worked Example (1,500 W Appliance)

Running a **1,500 W** heater/appliance for **4 hours/day** over **30 days** at **₹8 per kWh**:

- Daily kWh: \`(1,500 × 4) ÷ 1,000 = 6.0 kWh\`
- Monthly kWh: \`6.0 × 30 = 180 kWh (units)\`
- Estimated cost: \`180 × ₹8 = ₹1,440.00\`

Compare that with a 50 W ceiling fan running 12 hours/day: \`0.6 kWh/day = 18 units/month (₹144)\` — one-tenth the cost!

## How to Use the Dhiraj.app Electricity Bill Estimator

1. Open [Electricity Bill Estimator](https://dhiraj.app/tools/electricity-bill-estimator).
2. Add each appliance with its **wattage**, **quantity**, and typical **hours per day**.
3. Enter your average **rate per kWh (unit)** from a recent bill.
4. Compare each appliance's share of total kWh to spot the biggest monthly savings opportunities.

## Common Mistakes

- **Assuming inverter ACs or fridges draw peak wattage 100% of the time:** Thermostats throttle down once target temperature is reached.
- **Ignoring tiered slab jumps:** Crossing from a cheaper slab into a higher slab raises marginal cost steeply.
- **Forgetting fixed meter charges and taxes:** Add your bill's fixed line manually for closer reconciliation.

## Practical Energy-Audit Habit

Focus attention on heating and cooling loads first (geysers, air conditioners, room heaters, irons), which commonly represent **1,000–2,000 W** each. Shaving one hour of high-wattage heating per day saves far more money than unplugging a 5 W phone charger.

## Conclusion

Clear wattage math demystifies power bills in two minutes. Audit your home appliances inside the [Electricity Bill Estimator](https://dhiraj.app/tools/electricity-bill-estimator) and fold realistic seasonal utility bills into your [Monthly Budget Planner](https://dhiraj.app/tools/monthly-budget-planner).`,
  },
  {
    slug: "fuel-cost-calculator-guide",
    routePrefix: "finance",
    guideKind: "tool",
    title: "Fuel Cost Calculator Guide: Trip Budget, Litres Needed & Cost per km",
    seoTitle: "Fuel Cost Calculator: Trip Expense & Cost/km | Dhiraj.blog",
    metaDescription:
      "Calculate litres of petrol or diesel needed, total trip fuel cost, and exact cost per kilometre for commutes, road trips, and shared rides.",
    excerpt:
      "Budget road trips accurately and split highway fuel costs fairly using real mileage instead of rough tank-gauge guesses.",
    categorySlug: "money-mathematics",
    locale: "en",
    status: "PUBLISHED",
    primaryToolSlug: "fuel-cost-calculator",
    toolSlugs: ["fuel-cost-calculator", "expense-splitter", "electricity-bill-estimator"],
    tags: ["Fuel Cost", "Road Trip", "Mileage", "Commuting"],
    isHighImpact: true,
    furtherReadingSlugs: ["expense-splitter-guide", "electricity-bill-estimator-guide"],
    calculationChecks: [
      {
        type: "fuel_cost",
        label: "300 km at 15 km/L and ₹102/L => 20 L, ₹2,040, ₹6.80/km",
        inputs: { distanceKm: 300, mileageKmPerLitre: 15, fuelPricePerLitre: 102 },
        expected: { litresNeeded: 20, totalCost: 2040, costPerKm: 6.8 },
        tolerance: 0.01,
      },
    ],
    codeChecks: [],
    faqs: [
      {
        question: "Should I use ARAI / brochure mileage or real-world mileage?",
        answer:
          "Always use your vehicle's observed real-world mileage (tank-to-tank average). Brochure figures come from standardized lab tests and are frequently 15%–30% optimistic in city traffic with AC running.",
      },
      {
        question: "Does this cover tolls, parking, and maintenance?",
        answer:
          "No — add highway tolls, parking fees, and wear-and-tear allowances separately when budgeting complete road-trip or vehicle reimbursement costs.",
      },
      {
        question: "How do I split a shared road trip's fuel cost cleanly?",
        answer:
          "Log the total fuel bill alongside tolls and snacks inside the Expense Splitter so every passenger sees their fair share automatically.",
      },
    ],
    contentMarkdown: `## Introduction

Planning a weekend road trip, evaluating a long daily commute, or deciding between driving and taking a train starts with one practical number: **what will the fuel actually cost?**

The [Fuel Cost Calculator on Dhiraj.app](https://dhiraj.app/tools/fuel-cost-calculator) computes fuel litres required, total trip cost, and cost per kilometre for any journey.

> *Educational note:* This guide explains distance-and-efficiency math only and does not constitute financial or vehicle-purchase advice. Real-world fuel economy varies with traffic, AC usage, hills, load, and driving style.

## The Fuel Cost Formulas

- **Litres Needed** = \`Distance (km) ÷ Mileage (km/L)\`
- **Total Fuel Cost** = \`Litres Needed × Fuel Price per Litre\`
- **Cost per km** = \`Total Fuel Cost ÷ Distance (km)\`

### Verified Worked Example

A **300 km** round trip in a car averaging **15 km/L** at **₹102/L**:

- Fuel required: \`300 ÷ 15 = 20.00 litres\`
- Total fuel spend: \`20 × ₹102 = ₹2,040.00\`
- Cost per kilometre: \`₹2,040 ÷ 300 = ₹6.80 / km\`

Split equally among 4 friends, fuel works out to **₹510 per person** (before highway tolls).

## How to Use the Dhiraj.app Fuel Cost Calculator

1. Open [Fuel Cost Calculator](https://dhiraj.app/tools/fuel-cost-calculator).
2. Enter your **trip distance in km** (remember to double one-way distance for a round trip!).
3. Enter your vehicle's realistic **mileage (km/L)**.
4. Enter today's local **fuel price per litre**.
5. Inspect litres needed, total fuel spend, and exact ₹/km cost.

## Common Mistakes

- **Entering one-way distance for a round trip:** Always confirm whether return travel is included.
- **Trusting highway mileage for stop-and-go city commuting:** Traffic cuts fuel efficiency noticeably.
- **Forgetting non-fuel costs:** Tolls, parking, insurance, and servicing add meaningful cost per km over a year.

## Measuring Real-World Mileage Accurately

Fill your tank completely, reset the trip odometer, drive normally, and note exact litres added at the next full fill-up. Dividing distance driven by litres added gives far truer trip estimates than brochure figures.

## Conclusion

Knowing your true ₹/km turns road-trip budgets and commute trade-offs into quick, honest numbers. Estimate your next drive with the [Fuel Cost Calculator](https://dhiraj.app/tools/fuel-cost-calculator).`,
  },
];
