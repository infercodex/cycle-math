/**
 * @fileoverview Open-source reproductive cycle and fertility mathematics library.
 * Grounded in peer-reviewed clinical reproductive endocrinology (Wilcox et al. NEJM 1995, 1999).
 * 
 * Maintained by Free Ovulation Tracker (https://freeovulationtracker.com/)
 * License: MIT
 */

export interface DailyFertilityProbability {
  date: Date;
  daysToOvulation: number; // e.g. -5, -4, -3, -2, -1, 0
  clinicalProbability: number; // Wilcox NEJM 1995 empirical conception probability
  fertilityLevel: 'Low' | 'Moderate' | 'High' | 'Peak';
}

export interface FertileWindowResult {
  ovulationDate: Date;
  fertileWindowStart: Date;
  fertileWindowEnd: Date;
  peakFertilityStart: Date;
  peakFertilityEnd: Date;
  nextPeriodDate: Date;
  dailyProbabilities: DailyFertilityProbability[];
}

export interface ImplantationWindowResult {
  ovulationDate: Date;
  implantationWindowStart: Date; // 6 DPO
  implantationWindowEnd: Date; // 12 DPO
  peakImplantationStart: Date; // 8 DPO
  peakImplantationEnd: Date; // 10 DPO
  earliestHcgDetectionDate: Date; // ~10-11 DPO
  definitivePregnancyTestDate: Date; // 14 DPO
}

export interface HcgDoublingResult {
  draw1: number;
  draw2: number;
  hoursApart: number;
  doublingTimeHours: number;
  twoDayPercentageIncrease: number;
  trend: 'Normal Doubling' | 'Slow Rise' | 'Declining' | 'Plateau';
  clinicalInterpretation: string;
}

const MS_PER_DAY = 86400000;

/**
 * Calculates the 6-day clinical fertile window, estimated ovulation day, and daily conception
 * probabilities based on the Wilcox et al. (NEJM 1995) 6-day fertile window model.
 *
 * @param lmpDate First day of the last menstrual period (LMP)
 * @param cycleLength Average menstrual cycle length in days (typical range: 21-45 days, average: 28)
 * @param lutealLength Length of the post-ovulatory luteal phase in days (default: 14 days; range: 10-17 days)
 * @returns Comprehensive fertile window and conception probability breakdown
 *
 * @reference Wilcox AJ, Weinberg CR, Baird DD. Timing of sexual intercourse in relation to ovulation.
 *            N Engl J Med 1995; 333:1517-1521.
 */
export function calculateFertileWindow(
  lmpDate: Date,
  cycleLength: number,
  lutealLength: number = 14
): FertileWindowResult {
  if (!(lmpDate instanceof Date) || isNaN(lmpDate.getTime())) {
    throw new TypeError('lmpDate must be a valid Date object.');
  }
  if (typeof cycleLength !== 'number' || cycleLength < 18 || cycleLength > 60) {
    throw new RangeError('cycleLength must be a number between 18 and 60 days.');
  }
  if (typeof lutealLength !== 'number' || lutealLength < 8 || lutealLength > 20) {
    throw new RangeError('lutealLength must be a number between 8 and 20 days.');
  }

  const baseTime = lmpDate.getTime();
  const follicularDays = Math.max(1, cycleLength - lutealLength);
  
  // Ovulation = LMP + follicular phase length
  const ovulationDate = new Date(baseTime + follicularDays * MS_PER_DAY);
  
  // Wilcox 6-day window: Day of ovulation + 5 preceding days (O-5 to O)
  const fertileWindowStart = new Date(ovulationDate.getTime() - 5 * MS_PER_DAY);
  const fertileWindowEnd = new Date(ovulationDate.getTime());
  
  // Peak fertility: O-2, O-1, and O
  const peakFertilityStart = new Date(ovulationDate.getTime() - 2 * MS_PER_DAY);
  const peakFertilityEnd = new Date(ovulationDate.getTime());
  
  // Next cycle onset
  const nextPeriodDate = new Date(baseTime + cycleLength * MS_PER_DAY);

  // Empirical single-intercourse conception probabilities from Wilcox NEJM 1995
  // O-5: 10%, O-4: 16%, O-3: 14%, O-2: 27%, O-1: 31%, O: 33%
  const wilcoxProbabilities: Record<number, { prob: number; level: 'Low' | 'Moderate' | 'High' | 'Peak' }> = {
    [-5]: { prob: 0.10, level: 'Moderate' },
    [-4]: { prob: 0.16, level: 'Moderate' },
    [-3]: { prob: 0.14, level: 'Moderate' },
    [-2]: { prob: 0.27, level: 'Peak' },
    [-1]: { prob: 0.31, level: 'Peak' },
    [0]:  { prob: 0.33, level: 'Peak' },
  };

  const dailyProbabilities: DailyFertilityProbability[] = [];
  for (let offset = -5; offset <= 0; offset++) {
    const dayDate = new Date(ovulationDate.getTime() + offset * MS_PER_DAY);
    const item = wilcoxProbabilities[offset];
    dailyProbabilities.push({
      date: dayDate,
      daysToOvulation: offset,
      clinicalProbability: item.prob,
      fertilityLevel: item.level,
    });
  }

  return {
    ovulationDate,
    fertileWindowStart,
    fertileWindowEnd,
    peakFertilityStart,
    peakFertilityEnd,
    nextPeriodDate,
    dailyProbabilities,
  };
}

/**
 * Calculates the physiological blastocyst implantation window and earliest detection timelines
 * based on the Wilcox et al. (NEJM 1999) study on conceptus implantation timing.
 *
 * @param ovulationDate Confirmed or estimated date of ovulation
 * @returns Implantation time bounds and earliest hCG testing dates
 *
 * @reference Wilcox AJ, Baird DD, Weinberg CR. Time of implantation of the conceptus and loss of pregnancy.
 *            N Engl J Med 1999; 340:1796-1799.
 */
export function calculateImplantationWindow(ovulationDate: Date): ImplantationWindowResult {
  if (!(ovulationDate instanceof Date) || isNaN(ovulationDate.getTime())) {
    throw new TypeError('ovulationDate must be a valid Date object.');
  }

  const oTime = ovulationDate.getTime();

  // Implantation window spans 6 to 12 days post ovulation (DPO)
  // Peak implantation occurs between 8 and 10 DPO (accounting for 84% of viable implantations)
  const implantationWindowStart = new Date(oTime + 6 * MS_PER_DAY);
  const implantationWindowEnd = new Date(oTime + 12 * MS_PER_DAY);
  const peakImplantationStart = new Date(oTime + 8 * MS_PER_DAY);
  const peakImplantationEnd = new Date(oTime + 10 * MS_PER_DAY);

  // Sensitive urine hCG test (10-25 mIU/mL) can detect pregnancy 2-3 days after implantation (~11 DPO)
  // Definitive clinical test is recommended by 14 DPO (expected period day)
  const earliestHcgDetectionDate = new Date(oTime + 11 * MS_PER_DAY);
  const definitivePregnancyTestDate = new Date(oTime + 14 * MS_PER_DAY);

  return {
    ovulationDate,
    implantationWindowStart,
    implantationWindowEnd,
    peakImplantationStart,
    peakImplantationEnd,
    earliestHcgDetectionDate,
    definitivePregnancyTestDate,
  };
}

/**
 * Calculates the serum human chorionic gonadotropin (hCG) doubling time in hours
 * and the expected 48-hour percentage increase between two quantitative blood draws.
 *
 * Mathematical formula:
 * Doubling Time (Td) = (hoursApart * ln(2)) / ln(draw2 / draw1)
 *
 * @param draw1 Initial hCG level in mIU/mL
 * @param draw2 Second hCG level in mIU/mL
 * @param hoursApart Elapsed time between draws in hours (must be > 0)
 * @returns Calculated doubling metrics and clinical categorization
 */
export function calculateHcgDoublingTime(
  draw1: number,
  draw2: number,
  hoursApart: number
): HcgDoublingResult {
  if (typeof draw1 !== 'number' || draw1 <= 0 || isNaN(draw1)) {
    throw new RangeError('draw1 must be a positive number greater than 0.');
  }
  if (typeof draw2 !== 'number' || draw2 <= 0 || isNaN(draw2)) {
    throw new RangeError('draw2 must be a positive number greater than 0.');
  }
  if (typeof hoursApart !== 'number' || hoursApart <= 0 || isNaN(hoursApart)) {
    throw new RangeError('hoursApart must be a positive number greater than 0.');
  }

  // Two-day (48-hour) percentage increase: ((draw2 / draw1) ^ (48 / hoursApart) - 1) * 100
  const ratio = draw2 / draw1;
  const twoDayPercentageIncrease = (Math.pow(ratio, 48 / hoursApart) - 1) * 100;

  if (ratio === 1) {
    return {
      draw1,
      draw2,
      hoursApart,
      doublingTimeHours: Infinity,
      twoDayPercentageIncrease: 0,
      trend: 'Plateau',
      clinicalInterpretation: 'hCG levels have remained unchanged across the observation interval.',
    };
  }

  if (ratio < 1) {
    // Declining levels: Calculate half-life (hours * ln(0.5) / ln(draw2 / draw1))
    const halfLifeHours = (hoursApart * Math.LN2) / Math.log(draw1 / draw2);
    return {
      draw1,
      draw2,
      hoursApart,
      doublingTimeHours: -halfLifeHours,
      twoDayPercentageIncrease: Math.round(twoDayPercentageIncrease * 10) / 10,
      trend: 'Declining',
      clinicalInterpretation: `hCG levels are decreasing with an estimated half-life of ${Math.round(halfLifeHours * 10) / 10} hours. Requires clinical correlation with an obstetrician.`,
    };
  }

  // Rising levels
  const doublingTimeHours = (hoursApart * Math.LN2) / Math.log(ratio);
  const roundedDoubling = Math.round(doublingTimeHours * 10) / 10;
  const roundedPercent = Math.round(twoDayPercentageIncrease * 10) / 10;

  let trend: 'Normal Doubling' | 'Slow Rise' = 'Normal Doubling';
  let clinicalInterpretation = '';

  // In early pregnancy (< 6,000 mIU/mL), expected doubling time is typically 48-72 hours
  if (doublingTimeHours <= 72) {
    trend = 'Normal Doubling';
    clinicalInterpretation = `Typical early pregnancy doubling trajectory (${roundedDoubling} hours; ~${roundedPercent}% 48h rise).`;
  } else {
    trend = 'Slow Rise';
    clinicalInterpretation = `Sub-expected doubling pace (${roundedDoubling} hours). Clinical correlation and ultrasound evaluation recommended if indicated.`;
  }

  return {
    draw1,
    draw2,
    hoursApart,
    doublingTimeHours: roundedDoubling,
    twoDayPercentageIncrease: roundedPercent,
    trend,
    clinicalInterpretation,
  };
}
