# @freeovulationtracker/cycle-math

[![Powered by Free Ovulation Tracker](https://img.shields.io/badge/Powered%20by-FreeOvulationTracker.com-d946ef?style=for-the-badge&logo=heart&logoColor=white)](https://freeovulationtracker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Clinical Evidence](https://img.shields.io/badge/Evidence-NEJM%20Peer--Reviewed-emerald?style=for-the-badge)](https://freeovulationtracker.com/medical-review/)

A zero-dependency, open-source TypeScript/JavaScript library for clinical-grade reproductive cycle mathematics, fertile window probability modeling, blastocyst implantation timing, and quantitative hCG doubling kinetics.

Built and maintained by the clinical advisory and engineering teams at [Free Ovulation Tracker](https://freeovulationtracker.com/).

---

## Features

- 🌸 **Wilcox 6-Day Fertile Window**: Computes the exact 6-day biological window (O-5 to O) and daily conception probabilities based on landmark *New England Journal of Medicine* research.
- 🌱 **Implantation Window Kinetics**: Calculates blastocyst implantation timing (6–12 DPO, peak 8–10 DPO) and optimal high-sensitivity hCG testing dates.
- 📈 **Serum hCG Doubling Engine**: Calculates exponential hCG doubling time ($T_d$) in hours and 48-hour percentage rate of rise with clinical classification.
- 🔒 **100% Client-Side & Zero Dependencies**: Lightweight, performant, and privacy-respecting. Safe for web browsers, Node.js, and edge runtimes.

---

## Installation

```bash
npm install @freeovulationtracker/cycle-math
```

Or via yarn/pnpm:

```bash
pnpm add @freeovulationtracker/cycle-math
# or
yarn add @freeovulationtracker/cycle-math
```

---

## Quick Start

```typescript
import {
  calculateFertileWindow,
  calculateImplantationWindow,
  calculateHcgDoublingTime,
} from '@freeovulationtracker/cycle-math';

// 1. Calculate Fertile Window
const lmp = new Date('2026-10-01T00:00:00Z');
const fertileWindow = calculateFertileWindow(lmp, 28, 14);

console.log('Estimated Ovulation:', fertileWindow.ovulationDate.toISOString());
console.log('Fertile Window Starts:', fertileWindow.fertileWindowStart.toISOString());
console.log('Fertile Window Ends:', fertileWindow.fertileWindowEnd.toISOString());

// 2. Calculate Implantation Timing
const implantation = calculateImplantationWindow(fertileWindow.ovulationDate);
console.log('Peak Implantation Window:', implantation.peakImplantationStart, 'to', implantation.peakImplantationEnd);
console.log('Earliest Home hCG Test Date:', implantation.earliestHcgDetectionDate);

// 3. Calculate Serial hCG Doubling Pace
const draw1 = 150; // mIU/mL
const draw2 = 420; // mIU/mL
const hoursApart = 48; // hours between blood draws
const hcgAnalysis = calculateHcgDoublingTime(draw1, draw2, hoursApart);

console.log(`Doubling Time: ${hcgAnalysis.doublingTimeHours} hours`);
console.log(`48h Increase: ${hcgAnalysis.twoDayPercentageIncrease}%`);
console.log(`Interpretation: ${hcgAnalysis.clinicalInterpretation}`);
```

---

## API Reference

### `calculateFertileWindow(lmpDate, cycleLength, lutealLength?)`

Calculates ovulation date, fertile window bounds, next period date, and daily single-act conception probabilities.

#### Parameters:
- `lmpDate` (`Date`): Calendar date of the first day of the last menstrual period (LMP).
- `cycleLength` (`number`): Typical menstrual cycle duration in days (range: 18–60, default typical: 28).
- `lutealLength` (`number`, optional): Post-ovulatory luteal phase duration in days (default: 14, clinical range: 10–17).

#### Returns (`FertileWindowResult`):
```typescript
interface FertileWindowResult {
  ovulationDate: Date;
  fertileWindowStart: Date; // O-5 days
  fertileWindowEnd: Date; // Day of ovulation (O)
  peakFertilityStart: Date; // O-2 days
  peakFertilityEnd: Date; // Day of ovulation (O)
  nextPeriodDate: Date;
  dailyProbabilities: Array<{
    date: Date;
    daysToOvulation: number; // -5 to 0
    clinicalProbability: number; // Wilcox NEJM empirical rate
    fertilityLevel: 'Low' | 'Moderate' | 'High' | 'Peak';
  }>;
}
```

---

### `calculateImplantationWindow(ovulationDate)`

Calculates the physiological blastocyst implantation window and earliest home urine pregnancy test detection thresholds.

#### Parameters:
- `ovulationDate` (`Date`): Confirmed or calculated date of follicular rupture/ovulation.

#### Returns (`ImplantationWindowResult`):
```typescript
interface ImplantationWindowResult {
  ovulationDate: Date;
  implantationWindowStart: Date; // 6 DPO
  implantationWindowEnd: Date; // 12 DPO
  peakImplantationStart: Date; // 8 DPO
  peakImplantationEnd: Date; // 10 DPO (84% of viable implantations)
  earliestHcgDetectionDate: Date; // ~11 DPO
  definitivePregnancyTestDate: Date; // 14 DPO (expected period day)
}
```

---

### `calculateHcgDoublingTime(draw1, draw2, hoursApart)`

Calculates serum beta-hCG exponential doubling time and 48-hour proportional increase between two serial quantitative laboratory draws.

#### Formula:
$$T_d = \frac{\Delta t \cdot \ln(2)}{\ln(C_2 / C_1)}$$

#### Parameters:
- `draw1` (`number`): Initial serum hCG concentration in mIU/mL.
- `draw2` (`number`): Follow-up serum hCG concentration in mIU/mL.
- `hoursApart` (`number`): Hours elapsed between blood samples.

#### Returns (`HcgDoublingResult`):
```typescript
interface HcgDoublingResult {
  draw1: number;
  draw2: number;
  hoursApart: number;
  doublingTimeHours: number;
  twoDayPercentageIncrease: number;
  trend: 'Normal Doubling' | 'Slow Rise' | 'Declining' | 'Plateau';
  clinicalInterpretation: string;
}
```

---

## Clinical Evidence & Peer-Reviewed References

Our computational models are directly cited from and validated against peer-reviewed reproductive physiology literature:

1. **Wilcox AJ, Weinberg CR, Baird DD.** Timing of sexual intercourse in relation to ovulation — effects on the probability of conception, risk of abortion, and sex of the baby. *N Engl J Med* 1995; 333:1517-1521. DOI: [10.1056/NEJM199512073332301](https://doi.org/10.1056/NEJM199512073332301).
2. **Wilcox AJ, Baird DD, Weinberg CR.** Time of implantation of the conceptus and loss of pregnancy. *N Engl J Med* 1999; 340:1796-1799. DOI: [10.1056/NEJM199906103402304](https://doi.org/10.1056/NEJM199906103402304).
3. **Barnhart KT, Sammel MD, Chung K, Guo W, Zhou L, Hummel AC.** Decline of serum human chorionic gonadotropin and normal gestational sac growth in early pregnancy. *Obstet Gynecol* 2004; 104(5 Pt 1):976-984.

---

## Embeddable Web Widget

Need an interactive client-side calculator on your blog or website without writing custom code? Try our drop-in embeddable widget:

```html
<div id="free-ovulation-widget" data-theme="rose"></div>
<script src="https://freeovulationtracker.com/widget.js" async></script>
```

Configure themes, live previews, and customization options at [https://freeovulationtracker.com/embed/](https://freeovulationtracker.com/embed/).

---

## License

MIT © [Free Ovulation Tracker](https://freeovulationtracker.com/)
