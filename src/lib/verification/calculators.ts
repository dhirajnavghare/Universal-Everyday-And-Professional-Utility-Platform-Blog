import type { CalculationCheck, VerificationResult } from "@/lib/types";
import { roundTo } from "@/lib/utils";

/**
 * Pure programmatic math engines aligned with Dhiraj.app formulas.
 * Used to verify example numbers inside educational guides before publication.
 */

export function calcEmi(principal: number, annualRatePercent: number, tenureMonths: number) {
  if (principal <= 0 || annualRatePercent < 0 || tenureMonths <= 0) return null;
  const r = annualRatePercent / 12 / 100;
  const emi =
    r === 0
      ? principal / tenureMonths
      : (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principal;
  return {
    emi: roundTo(emi, 2),
    totalPayment: roundTo(totalPayment, 2),
    totalInterest: roundTo(totalInterest, 2),
  };
}

export function calcSimpleInterest(principal: number, ratePercent: number, years: number) {
  if (principal < 0 || ratePercent < 0 || years < 0) return null;
  const interest = roundTo((principal * ratePercent * years) / 100, 2);
  return { interest, totalAmount: roundTo(principal + interest, 2) };
}

export function calcCompoundInterest(
  principal: number,
  ratePercent: number,
  years: number,
  compoundingPerYear = 1
) {
  if (principal < 0 || ratePercent < 0 || years < 0 || compoundingPerYear <= 0) return null;
  const r = ratePercent / 100;
  const totalAmount = roundTo(
    principal * Math.pow(1 + r / compoundingPerYear, compoundingPerYear * years),
    2
  );
  return {
    totalAmount,
    interest: roundTo(totalAmount - principal, 2),
    effectiveAnnualRate: roundTo(
      (Math.pow(1 + r / compoundingPerYear, compoundingPerYear) - 1) * 100,
      3
    ),
  };
}

export function calcPercentage(value: number, percent: number) {
  const percentOf = roundTo((value * percent) / 100, 4);
  const afterIncrease = roundTo(value + percentOf, 4);
  const afterDecrease = roundTo(value - percentOf, 4);
  return { percentOf, afterIncrease, afterDecrease };
}

export function calcPercentageChange(oldValue: number, newValue: number) {
  if (oldValue === 0) return null;
  return {
    changePercent: roundTo(((newValue - oldValue) / oldValue) * 100, 2),
    difference: roundTo(newValue - oldValue, 2),
  };
}

function parseIsoUtc(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

export function calcDateDifferenceDays(startISO: string, endISO: string) {
  const a = parseIsoUtc(startISO);
  const b = parseIsoUtc(endISO);
  if (!a || !b) return null;
  const totalDays = Math.round(Math.abs(b.getTime() - a.getTime()) / 86_400_000);
  return { totalDays, totalWeeks: roundTo(totalDays / 7, 2) };
}

export function calcWorkingDays(
  startISO: string,
  endISO: string,
  holidaysISO: string[] = [],
  weekendDays: number[] = [0, 6]
) {
  const start = parseIsoUtc(startISO);
  const end = parseIsoUtc(endISO);
  if (!start || !end || end < start) return null;
  const holidays = new Set(holidaysISO);
  const weekends = new Set(weekendDays);
  let calendarDays = 0;
  let workingDays = 0;
  const cur = new Date(start.getTime());
  while (cur <= end) {
    calendarDays++;
    const iso = cur.toISOString().slice(0, 10);
    if (!weekends.has(cur.getUTCDay()) && !holidays.has(iso)) {
      workingDays++;
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return { calendarDays, workingDays };
}

export function calcSalaryIncrement(currentAnnual: number, hikePercent: number) {
  if (currentAnnual < 0) return null;
  const increaseAmount = roundTo((currentAnnual * hikePercent) / 100, 2);
  const newAnnual = roundTo(currentAnnual + increaseAmount, 2);
  return {
    increaseAmount,
    newAnnual,
    newMonthly: roundTo(newAnnual / 12, 2),
  };
}

export function calcWeightedGpa(points: number[], credits: number[]) {
  if (points.length === 0 || points.length !== credits.length) return null;
  let totalCredits = 0;
  let weightedSum = 0;
  for (let i = 0; i < points.length; i++) {
    const c = credits[i]!;
    const p = points[i]!;
    if (c < 0) return null;
    totalCredits += c;
    weightedSum += p * c;
  }
  if (totalCredits === 0) return null;
  return { gpa: roundTo(weightedSum / totalCredits, 2), totalCredits };
}

export function calcCgpaToPercent(cgpa: number, multiplier = 9.5) {
  return { percentage: roundTo(cgpa * multiplier, 2) };
}

export function calcUnitConversion(value: number, from: string, to: string) {
  const key = `${from}->${to}`;
  const factors: Record<string, number> = {
    "km->mi": 0.621371,
    "mi->km": 1.60934,
    "kg->lb": 2.20462,
    "m->cm": 100,
    "GB->MB_decimal": 1000,
    "GiB->MiB_binary": 1024,
    "GB->GiB": 1 / 1.073741824,
  };
  if (key === "C->F") return { result: roundTo((value * 9) / 5 + 32, 2) };
  if (key === "F->C") return { result: roundTo(((value - 32) * 5) / 9, 2) };
  const f = factors[key];
  if (f === undefined) return null;
  return { result: roundTo(value * f, 2) };
}

export function calcBudget503020(monthlyNetIncome: number) {
  if (monthlyNetIncome < 0) return null;
  return {
    needs: roundTo(monthlyNetIncome * 0.5, 2),
    wants: roundTo(monthlyNetIncome * 0.3, 2),
    savings: roundTo(monthlyNetIncome * 0.2, 2),
  };
}

export function calcTimeDurationMinutes(startHHMM: string, endHHMM: string) {
  const parse = (s: string) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return h * 60 + min;
  };
  const a = parse(startHHMM);
  const b = parse(endHHMM);
  if (a === null || b === null) return null;
  const totalMinutes = b >= a ? b - a : 1440 - a + b;
  return {
    totalMinutes,
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
    decimalHours: roundTo(totalMinutes / 60, 2),
  };
}

export function calcDiscount(originalPrice: number, discountPercent: number, taxPercent = 0) {
  if (originalPrice < 0 || discountPercent < 0 || discountPercent > 100 || taxPercent < 0)
    return null;
  const savings = (originalPrice * discountPercent) / 100;
  const discountedPrice = originalPrice - savings;
  const taxAmount = (discountedPrice * taxPercent) / 100;
  return {
    savings: roundTo(savings, 2),
    discountedPrice: roundTo(discountedPrice, 2),
    taxAmount: roundTo(taxAmount, 2),
    finalPrice: roundTo(discountedPrice + taxAmount, 2),
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function calcRatio(a: number, b: number, solveC?: number) {
  if (a <= 0 || b <= 0) return null;
  const d = gcd(a, b);
  const result: Record<string, number> = {
    simplifiedA: Math.round(a) / d,
    simplifiedB: Math.round(b) / d,
  };
  if (solveC !== undefined) {
    result.solvedD = roundTo((b * solveC) / a, 2);
  }
  return result;
}

export function calcTipSplit(billAmount: number, tipPercent: number, people: number) {
  if (billAmount < 0 || tipPercent < 0 || people <= 0) return null;
  const tipAmount = (billAmount * tipPercent) / 100;
  const totalBill = billAmount + tipAmount;
  return {
    tipAmount: roundTo(tipAmount, 2),
    totalBill: roundTo(totalBill, 2),
    perPerson: roundTo(totalBill / people, 2),
  };
}

export function calcUnitPrice(price: number, quantity: number) {
  if (price < 0 || quantity <= 0) return null;
  return {
    unitPrice: roundTo(price / quantity, 4),
    perHundred: roundTo((price / quantity) * 100, 2),
  };
}

export function calcOvertime(
  regularHours: number,
  overtimeHours: number,
  hourlyRate: number,
  multiplier = 1.5
) {
  if (regularHours < 0 || overtimeHours < 0 || hourlyRate < 0 || multiplier < 1) return null;
  const regularPay = regularHours * hourlyRate;
  const overtimePay = overtimeHours * hourlyRate * multiplier;
  return {
    regularPay: roundTo(regularPay, 2),
    overtimePay: roundTo(overtimePay, 2),
    grossPay: roundTo(regularPay + overtimePay, 2),
  };
}

export function calcAttendance(totalClasses: number, attendedClasses: number, targetPercent = 75) {
  if (
    totalClasses <= 0 ||
    attendedClasses < 0 ||
    attendedClasses > totalClasses ||
    targetPercent <= 0 ||
    targetPercent >= 100
  ) {
    return null;
  }
  const currentPercent = roundTo((attendedClasses / totalClasses) * 100, 2);
  let classesNeeded = 0;
  let classesCanMiss = 0;
  if (currentPercent < targetPercent) {
    classesNeeded = Math.max(
      0,
      Math.ceil(
        ((targetPercent / 100) * totalClasses - attendedClasses) / (1 - targetPercent / 100)
      )
    );
  } else {
    classesCanMiss = Math.max(
      0,
      Math.floor(attendedClasses / (targetPercent / 100) - totalClasses)
    );
  }
  return { currentPercent, classesNeeded, classesCanMiss };
}

export function calcLeaveBalance(
  openingBalance: number,
  accruedPerMonth: number,
  monthsElapsed: number,
  leavesTaken: number,
  carryForwardCap: number
) {
  const earned = roundTo(accruedPerMonth * monthsElapsed, 2);
  const totalAvailable = roundTo(openingBalance + earned, 2);
  const closingBalance = roundTo(totalAvailable - leavesTaken, 2);
  const carriedForward =
    carryForwardCap > 0
      ? roundTo(Math.min(Math.max(closingBalance, 0), carryForwardCap), 2)
      : Math.max(closingBalance, 0);
  const lapsed = roundTo(Math.max(0, closingBalance - carriedForward), 2);
  return { earned, totalAvailable, closingBalance, carriedForward, lapsed };
}

export function calcProfitMargin(cost: number, revenue: number) {
  if (cost <= 0 || revenue < 0) return null;
  const profit = revenue - cost;
  return {
    profit: roundTo(profit, 2),
    marginPercent: revenue > 0 ? roundTo((profit / revenue) * 100, 2) : 0,
    markupPercent: roundTo((profit / cost) * 100, 2),
  };
}

export function calcBreakEven(
  fixedCosts: number,
  pricePerUnit: number,
  variableCostPerUnit: number
) {
  const contribution = pricePerUnit - variableCostPerUnit;
  if (fixedCosts < 0 || contribution <= 0) return null;
  const exactUnits = fixedCosts / contribution;
  const breakEvenUnits = Math.ceil(exactUnits);
  return {
    contributionPerUnit: roundTo(contribution, 2),
    breakEvenUnits,
    breakEvenRevenue: roundTo(breakEvenUnits * pricePerUnit, 2),
  };
}

export function calcFuelCost(
  distanceKm: number,
  mileageKmPerLitre: number,
  fuelPricePerLitre: number
) {
  if (distanceKm < 0 || mileageKmPerLitre <= 0 || fuelPricePerLitre < 0) return null;
  const litresNeeded = distanceKm / mileageKmPerLitre;
  const totalCost = litresNeeded * fuelPricePerLitre;
  return {
    litresNeeded: roundTo(litresNeeded, 2),
    totalCost: roundTo(totalCost, 2),
    costPerKm: distanceKm > 0 ? roundTo(totalCost / distanceKm, 2) : 0,
  };
}

export function calcElectricityBill(
  watts: number,
  hoursPerDay: number,
  days: number,
  ratePerKwh: number
) {
  if (watts < 0 || hoursPerDay < 0 || days < 0 || ratePerKwh < 0) return null;
  const kwh = (watts * hoursPerDay * days) / 1000;
  return {
    kwh: roundTo(kwh, 2),
    cost: roundTo(kwh * ratePerKwh, 2),
  };
}

export function calcHourlyRate(
  desiredAnnualIncome: number,
  annualExpenses: number,
  billableHoursPerWeek: number,
  workingWeeksPerYear: number,
  taxBufferPercent = 0
) {
  if (billableHoursPerWeek <= 0 || workingWeeksPerYear <= 0) return null;
  const totalHours = billableHoursPerWeek * workingWeeksPerYear;
  const baseNeeded = desiredAnnualIncome + annualExpenses;
  const grossNeeded =
    taxBufferPercent >= 0 && taxBufferPercent < 95
      ? baseNeeded / (1 - taxBufferPercent / 100)
      : baseNeeded;
  return {
    annualBillableHours: roundTo(totalHours, 1),
    grossRevenueNeeded: roundTo(grossNeeded, 2),
    hourlyRate: roundTo(grossNeeded / totalHours, 2),
    dailyRate: roundTo((grossNeeded / totalHours) * 8, 2),
    monthlyTarget: roundTo(grossNeeded / 12, 2),
  };
}

export function calcMarks(obtained: number[], total: number[]) {
  if (obtained.length === 0 || obtained.length !== total.length) return null;
  const totalObtained = obtained.reduce((s, v) => s + v, 0);
  const totalMax = total.reduce((s, v) => s + v, 0);
  if (totalMax <= 0) return null;
  return {
    totalObtained: roundTo(totalObtained, 2),
    totalMax: roundTo(totalMax, 2),
    percentage: roundTo((totalObtained / totalMax) * 100, 2),
    averageMarks: roundTo(totalObtained / obtained.length, 2),
  };
}

export function runCalculationChecks(checks: CalculationCheck[]): VerificationResult[] {
  return checks.map((check) => {
    const inp = check.inputs;
    const tol = check.tolerance ?? 1.0;
    let actual: Record<string, number | string> | null = null;

    switch (check.type) {
      case "emi":
        actual = calcEmi(
          Number(inp.principal),
          Number(inp.annualRatePercent),
          Number(inp.tenureMonths)
        );
        break;
      case "simple_interest":
        actual = calcSimpleInterest(
          Number(inp.principal),
          Number(inp.ratePercent),
          Number(inp.years)
        );
        break;
      case "compound_interest":
        actual = calcCompoundInterest(
          Number(inp.principal),
          Number(inp.ratePercent),
          Number(inp.years),
          Number(inp.compoundingPerYear ?? 1)
        );
        break;
      case "percentage":
        if (inp.oldValue !== undefined && inp.newValue !== undefined) {
          actual = calcPercentageChange(Number(inp.oldValue), Number(inp.newValue));
        } else {
          actual = calcPercentage(Number(inp.value), Number(inp.percent));
        }
        break;
      case "working_days":
        actual = calcWorkingDays(
          String(inp.startISO),
          String(inp.endISO),
          Array.isArray(inp.holidaysISO) ? (inp.holidaysISO as string[]) : [],
          Array.isArray(inp.weekendDays) ? (inp.weekendDays as number[]) : [0, 6]
        );
        break;
      case "date_difference":
        actual = calcDateDifferenceDays(String(inp.startISO), String(inp.endISO));
        break;
      case "salary_increment":
        actual = calcSalaryIncrement(Number(inp.currentAnnual), Number(inp.hikePercent));
        break;
      case "gpa":
        actual = calcWeightedGpa(
          Array.isArray(inp.points) ? (inp.points as number[]) : [],
          Array.isArray(inp.credits) ? (inp.credits as number[]) : []
        );
        break;
      case "cgpa":
        actual = calcCgpaToPercent(Number(inp.cgpa), Number(inp.multiplier ?? 9.5));
        break;
      case "unit_conversion":
        actual = calcUnitConversion(Number(inp.value), String(inp.from), String(inp.to));
        break;
      case "budget_50_30_20":
        actual = calcBudget503020(Number(inp.monthlyNetIncome));
        break;
      case "time_duration":
        actual = calcTimeDurationMinutes(String(inp.startHHMM), String(inp.endHHMM));
        break;
      case "discount":
        actual = calcDiscount(
          Number(inp.originalPrice),
          Number(inp.discountPercent),
          Number(inp.taxPercent ?? 0)
        );
        break;
      case "ratio":
        actual = calcRatio(
          Number(inp.a),
          Number(inp.b),
          inp.solveC !== undefined ? Number(inp.solveC) : undefined
        );
        break;
      case "tip_split":
        actual = calcTipSplit(Number(inp.billAmount), Number(inp.tipPercent), Number(inp.people));
        break;
      case "unit_price":
        actual = calcUnitPrice(Number(inp.price), Number(inp.quantity));
        break;
      case "overtime":
        actual = calcOvertime(
          Number(inp.regularHours),
          Number(inp.overtimeHours),
          Number(inp.hourlyRate),
          Number(inp.multiplier ?? 1.5)
        );
        break;
      case "attendance":
        actual = calcAttendance(
          Number(inp.totalClasses),
          Number(inp.attendedClasses),
          Number(inp.targetPercent ?? 75)
        );
        break;
      case "leave_balance":
        actual = calcLeaveBalance(
          Number(inp.openingBalance),
          Number(inp.accruedPerMonth),
          Number(inp.monthsElapsed),
          Number(inp.leavesTaken),
          Number(inp.carryForwardCap)
        );
        break;
      case "profit_margin":
        actual = calcProfitMargin(Number(inp.cost), Number(inp.revenue));
        break;
      case "break_even":
        actual = calcBreakEven(
          Number(inp.fixedCosts),
          Number(inp.pricePerUnit),
          Number(inp.variableCostPerUnit)
        );
        break;
      case "fuel_cost":
        actual = calcFuelCost(
          Number(inp.distanceKm),
          Number(inp.mileageKmPerLitre),
          Number(inp.fuelPricePerLitre)
        );
        break;
      case "electricity_bill":
        actual = calcElectricityBill(
          Number(inp.watts),
          Number(inp.hoursPerDay),
          Number(inp.days),
          Number(inp.ratePerKwh)
        );
        break;
      case "hourly_rate":
        actual = calcHourlyRate(
          Number(inp.desiredAnnualIncome),
          Number(inp.annualExpenses),
          Number(inp.billableHoursPerWeek),
          Number(inp.workingWeeksPerYear),
          Number(inp.taxBufferPercent ?? 0)
        );
        break;
      case "marks":
        actual = calcMarks(
          Array.isArray(inp.obtained) ? (inp.obtained as number[]) : [],
          Array.isArray(inp.total) ? (inp.total as number[]) : []
        );
        break;
    }

    if (!actual) {
      return {
        passed: false,
        label: check.label,
        kind: "calculation",
        details: "Invalid inputs for calculation check.",
        expected: check.expected,
        actual: null,
      };
    }

    const mismatches: string[] = [];
    for (const [key, expVal] of Object.entries(check.expected)) {
      const actVal = actual[key];
      if (typeof expVal === "number" && typeof actVal === "number") {
        if (Math.abs(expVal - actVal) > tol) {
          mismatches.push(`${key}: expected ${expVal}, got ${actVal}`);
        }
      } else if (String(expVal) !== String(actVal)) {
        mismatches.push(`${key}: expected ${String(expVal)}, got ${String(actVal)}`);
      }
    }

    return {
      passed: mismatches.length === 0,
      label: check.label,
      kind: "calculation",
      details:
        mismatches.length === 0
          ? "Verified programmatically within tolerance."
          : `Mismatch: ${mismatches.join("; ")}`,
      expected: check.expected,
      actual,
    };
  });
}
