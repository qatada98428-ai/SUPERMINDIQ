/**
 * SUPER MIND CHALLENGE — Official Kangaroo KSA Bank (2020–2025)
 * Level 4 (Cadet — Grades 7 & 8 / الأول والثاني المتوسط)
 * 15 Distinct Medium (4-Point) Templates: KSA-L4-T4-01 .. KSA-L4-T4-15
 */

import type { TemplateGeneratorModule } from "../../../types";
import {
  buildFiveChoiceOptions,
  buildFiveNumericOptions,
  makeKangarooTemplate,
} from "../../upper-factory";
import { AR_NOUNS, arCount } from "../../../arabic-grammar";

function sumDigits(n: number): number {
  return String(Math.abs(n))
    .split("")
    .reduce((acc, ch) => acc + Number(ch), 0);
}

function formatMinSec(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatHourMin(totalMin: number): string {
  const norm = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function solveUniqueLinearCombination(a: number, b: number, total: number): { x: number; y: number } {
  for (let x = 0; x * a <= total; x++) {
    const rem = total - x * a;
    if (rem % b === 0) {
      return { x, y: rem / b };
    }
  }
  return { x: 0, y: 0 };
}

// Source: Kangaroo KSA 2024 Cadet Q11
const KSA_L4_T4_01 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-01",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number][] = [
      // [totalSlices, eatenSlices] -> gapAngle = 360 * e / (n * (n - e))
      [10, 1], // 4° (exact 2024 Q11)
      [9, 1], // 5°
      [6, 1], // 12°
      [12, 2], // 6°
      [10, 2], // 9°
      [8, 2], // 15°
      [12, 3], // 10°
    ];
    const [n, e] = rng.pick(cases);
    const sliceDeg = 360 / n;
    const gapDeg = (360 * e) / (n * (n - e));

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: gapDeg,
        pedagogicalDistractors: [gapDeg - 1, gapDeg + 1, gapDeg - 2, gapDeg + 2, gapDeg + 3],
        minAllowed: 1,
        maxAllowed: 30,
        formatAr: (v) => `${v}°`,
        formatEn: (v) => `${v}°`,
      });
      return {
        scenarioId: "authentic-2024-q11",
        promptAr: `خبزت نورة كعكةً دائريةً وقطّعتها إلى ${arCount(n, AR_NOUNS.piece)} متساوية، ثم أكلت ${arCount(e, AR_NOUNS.piece, "acc")} ورتّبت القطع المتبقية على الدائرة بحيث تكون الفراغات الزاوية بين كل قطعتين متجاورتين متساوية. ما قياس الزاوية بين أي قطعتين متجاورتين؟`,
        promptEn: `Noura cut a circular cake into ${n} equal pieces. She ate ${e} piece(s) and spaced the remaining pieces evenly around the circle. What is the angle between any two adjacent pieces?`,
        visual: {
          component: "GeometryDiagram",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كعكة دائرية مقسمة إلى ${n} قطعة أُكل منها ${e} ووزّع الفراغ بالتساوي`,
          preserveLtrCoordinates: true,
          data: {
            variant: "circle-angles",
            labels: [`360°`, `?`],
            captionAr: `${n} قطع ← أُكل ${e} ← توزيع ${n - e} فجوات`,
            captionEn: `${n} slices, ${e} eaten, ${n - e} equal gaps`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n, e },
        summaryAr: `زاوية كل قطعة = 360° ÷ ${n} = ${sliceDeg}°، والفراغ الكلي = ${e * sliceDeg}° يُوزَّع بالتساوي على ${n - e} فجوات، فيكون قياس كل فجوة = ${gapDeg}°.`,
        summaryEn: `Each slice is 360°/${n} = ${sliceDeg}°, so ${e * sliceDeg}° of empty angle splits across ${n - e} gaps, giving ${gapDeg}° per gap.`,
        stepsAr: [
          `زاوية القطعة الواحدة = 360° ÷ ${n} = ${sliceDeg}°.`,
          `الزاوية الفارغة الكلية بعد أكل ${e} = ${e} × ${sliceDeg}° = ${e * sliceDeg}°.`,
          `تتوزع على ${n - e} فجوات متساوية، إذن زاوية كل فجوة = ${e * sliceDeg}° ÷ ${n - e} = ${gapDeg}°.`,
        ],
        stepsEn: [
          `One slice angle = 360° / ${n} = ${sliceDeg}°.`,
          `Empty angle = ${e} × ${sliceDeg}° = ${e * sliceDeg}°.`,
          `Divide by ${n - e} equal gaps: ${gapDeg}°.`,
        ],
        hintsAr: [
          `احسب قياس الزاوية المركزية لكل قطعة من الكعكة.`,
          `كم فجوةً توجد بين ${n - e} قطعةً مرتبةً على دائرة؟ (${n - e} فجوات).`,
          `اقسم زاوية القطع المأكولة (${e * sliceDeg}°) على ${n - e}.`,
        ],
        hintsEn: [
          `Compute the central angle of each cake slice.`,
          `There are ${n - e} gaps around the circle.`,
          `Divide ${e * sliceDeg}° by ${n - e}.`,
        ],
      };
    }

    // Parallel mode: Given n slices and resulting gapDeg, how many slices were eaten?
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: e,
      pedagogicalDistractors: [e + 1, e + 2, e + 3, Math.max(1, e - 1), e + 4],
      minAllowed: 1,
      maxAllowed: 7,
      formatAr: (v) => arCount(v, AR_NOUNS.piece),
      formatEn: (v) => (v === 1 ? "1 piece" : `${v} pieces`),
    });
    return {
      scenarioId: "parallel-find-eaten",
      promptAr: `قُطّعت كعكة دائرية إلى ${arCount(n, AR_NOUNS.piece)} متساوية، وبعد أن أكلت نورة عدداً من القطع رتّبت القطع المتبقية بانتظام على الدائرة فأصبحت الزاوية بين كل قطعتين متجاورتين تساوي ${gapDeg}°. كم قطعةً أكلت نورة؟`,
      promptEn: `A circular cake was cut into ${n} equal pieces. After Noura ate some pieces and spaced the rest evenly around the circle, the angle between adjacent pieces was ${gapDeg}°. How many pieces did she eat?`,
      visual: {
        component: "GeometryDiagram",
        rendererVersion: "1.0.0",
        ariaLabelAr: `كعكة من ${n} قطعة والزاوية بين كل قطعتين متبقيتين ${gapDeg} درجة`,
        preserveLtrCoordinates: true,
        data: {
          variant: "circle-angles",
          labels: [`${sliceDeg}°`, `${gapDeg}°`],
          captionAr: `${n} قطع ← فجوة ${gapDeg}° ← كم قطعةً أُكلت؟`,
          captionEn: `${n} slices, gap ${gapDeg}° → eaten = ?`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n, gapDeg },
      summaryAr: `كل قطعة متبقية مع فجوتها تشغل ${sliceDeg}° + ${gapDeg}° = ${sliceDeg + gapDeg}°، إذن عدد القطع المتبقية = 360° ÷ ${sliceDeg + gapDeg}° = ${n - e}، وعدد القطع المأكولة = ${e}.`,
      summaryEn: `Each remaining slice plus its gap takes ${sliceDeg + gapDeg}°, so 360°/${sliceDeg + gapDeg}° = ${n - e} remain and ${e} were eaten.`,
      stepsAr: [
        `زاوية كل قطعة = 360° ÷ ${n} = ${sliceDeg}°.`,
        `كل قطعة متبقية + فجوة واحدة = ${sliceDeg}° + ${gapDeg}° = ${sliceDeg + gapDeg}°.`,
        `عدد القطع المتبقية = 360° ÷ ${sliceDeg + gapDeg}° = ${n - e}، إذن أُكلت ${n} − ${n - e} = ${e}.`,
      ],
      stepsEn: [
        `Slice angle = ${sliceDeg}°.`,
        `Each remaining slice + gap = ${sliceDeg + gapDeg}°.`,
        `Remaining = 360 / ${sliceDeg + gapDeg} = ${n - e}, so eaten = ${e}.`,
      ],
      hintsAr: [
        `احسب زاوية القطعة الواحدة أولاً (${sliceDeg}°).`,
        `أضف زاوية الفجوة الواحدة (${gapDeg}°) إلى زاوية القطعة الواحدة.`,
        `اقسم 360° على المجموع لإيجاد عدد القطع المتبقية ثم اطرحه من ${n}.`,
      ],
      hintsEn: [
        `Find one slice's angle (${sliceDeg}°).`,
        `Add one gap (${gapDeg}°) to one slice.`,
        `Divide 360° by that sum to get the remaining slices.`,
      ],
    };
  },
  solve(p) {
    const n = p.n as number;
    if (p.mode === "authentic") {
      const e = p.e as number;
      return String((360 * e) / (n * (n - e)));
    }
    const g = p.gapDeg as number;
    const rem = 360 / (360 / n + g);
    return String(Math.round(n - rem));
  },
});

// Source: Kangaroo KSA 2024 Cadet Q14
const KSA_L4_T4_02 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-02",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // Each [a, b, E] has a strictly unique non-negative integer solution (x, y) to a*x + b*y = E
    const cases: [number, number, number][] = [
      [7, 5, 44], // x=2, y=6, days=8, other=52 (exact 2024 Q14)
      [7, 5, 39], // x=2, y=5, days=7, other=45
      [7, 5, 34], // x=2, y=4, days=6, other=38
      [8, 5, 41], // x=2, y=5, days=7, other=50
      [9, 5, 47], // x=3, y=4, days=7, other=51
      [7, 4, 37], // x=3, y=4, days=7, other=40
      [8, 3, 31], // x=2, y=5, days=7, other=46
    ];
    const [a, b, E] = rng.pick(cases);
    const { x, y } = solveUniqueLinearCombination(a, b, E);
    const days = x + y;
    const daily = a + b;
    const other = days * daily - E;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: other,
        pedagogicalDistractors: [other - 6, other + 6, other - 12, other - 4, other + 4],
        minAllowed: 20,
        maxAllowed: 90,
      });
      return {
        scenarioId: "authentic-2024-q14",
        promptAr: `تذهب البطريق «باولا» للصيد كل يوم وتعود دائماً بـ ${daily} سمكةً لصغارها الاثنين؛ تعطي كل يوم الصغير الذي تراه أولاً ${a} أسماك وتعطي الصغير الثاني ${b} أسماك. إذا كان مجموع ما أكله أحد الصغيرين خلال الأيام القليلة الماضية هو ${E} سمكةً، فكم سمكةً أكل الصغير الآخر؟`,
        promptEn: `Paula the penguin catches ${daily} fish every day for her two chicks, giving ${a} fish to the first chick she sees and ${b} fish to the second. Over the last few days one chick ate ${E} fish. How many fish did the other chick eat?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `كل يوم ${a} أسماك لصغير و ${b} للآخر وأحد الصغار أكل ${E} سمكة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "توزيع الأسماك اليومي",
            badgeEn: "Daily Fish Distribution",
            lines: [`كل يوم: ${a} + ${b} = ${daily} سمكة`, `أحد الصغار = ${E}  |  الآخر = ?`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a, b, E },
        summaryAr: `الطريقة الوحيدة لتكوين ${E} من ${a} و ${b} هي ${x} × ${a} + ${y} × ${b} = ${E}، أي خلال ${arCount(days, AR_NOUNS.day)}، فيكون إجمالي الأسماك ${days * daily}، وأكل الصغير الآخر ${days * daily} − ${E} = ${other} سمكةً.`,
        summaryEn: `The unique non-negative solution to ${a}x + ${b}y = ${E} is (${x}, ${y}), giving ${days} days, ${days * daily} total fish, and ${other} for the other chick.`,
        stepsAr: [
          `نحل المعادلة ${a}x + ${b}y = ${E} بالأعداد الصحيحة غير السالبة فنجد حلاً وحيداً: x = ${x} و y = ${y}.`,
          `إذن عدد الأيام = ${x} + ${y} = ${days} أيام.`,
          `إجمالي الأسماك = ${days} × ${daily} = ${days * daily}، وما أكله الآخر = ${days * daily} − ${E} = ${other}.`,
        ],
        stepsEn: [
          `Solve ${a}x + ${b}y = ${E} in non-negative integers: uniquely x = ${x}, y = ${y}.`,
          `Number of days = ${x} + ${y} = ${days}.`,
          `Other chick ate ${days} × ${daily} − ${E} = ${other}.`,
        ],
        hintsAr: [
          `اكتب العدد ${E} كمجموع لعدد من (${a}) وعدد من (${b}).`,
          `ستجد طريقةً وحيدةً لتكوين ${E}، ومنها تعرف عدد الأيام.`,
          `اضرب عدد الأيام في ${daily} ثم اطرح ${E}.`,
        ],
        hintsEn: [
          `Write ${E} as ${a}x + ${b}y with whole numbers x, y.`,
          `There is only one solution, which gives the total number of days.`,
          `Multiply the days by ${daily} and subtract ${E}.`,
        ],
      };
    }

    // Parallel mode (Dinar piggy bank): Find how many days they have been saving
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: days,
      pedagogicalDistractors: [days - 2, days - 1, days + 1, days + 2, days + 3],
      minAllowed: 3,
      maxAllowed: 14,
      formatAr: (v) => arCount(v, AR_NOUNS.day),
      formatEn: (v) => `${v} days`,
    });
    return {
      scenarioId: "parallel-dinar-days",
      promptAr: `يوزّع أب كل يوم ${arCount(daily, AR_NOUNS.dinar, "acc")} على ابنيه؛ فيعطي أحدهما ${arCount(a, AR_NOUNS.dinar, "acc")} ويعطي الآخر ${arCount(b, AR_NOUNS.dinar, "acc")}. إذا جمع أحد الابنين حتى الآن ${arCount(E, AR_NOUNS.dinar, "acc")}، فكم يوماً مرّ على بدء هذا التوزيع؟`,
      promptEn: `Each day a father gives ${a} dinars to one son and ${b} dinars to the other (${daily} dinars total). If one son has collected ${E} dinars so far, for how many days has this been going on?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `توزيع ${a} دنانير و ${b} دنانير يومياً ومجموع أحد الابنين ${E} ديناراً`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "حساب عدد الأيام",
          badgeEn: "Counting the Days",
          lines: [`${a}x + ${b}y = ${E}`, "عدد الأيام (x + y) = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, a, b, E },
      summaryAr: `الحل الصحيح غير السالب الوحيد للمعادلة ${a}x + ${b}y = ${E} هو x = ${x} و y = ${y}، إذن عدد الأيام = ${x} + ${y} = ${days}.`,
      summaryEn: `The unique whole-number solution to ${a}x + ${b}y = ${E} is x = ${x}, y = ${y}, giving ${days} days.`,
      stepsAr: [
        `نجرّب قيم x = 0, 1, 2, ... في المعادلة ${a}x + ${b}y = ${E}.`,
        `القيمة الوحيدة التي تجعل (${E} − ${a}x) قابلاً للقسمة على ${b} هي x = ${x}، وعندها y = ${y}.`,
        `إذن عدد الأيام = ${x} + ${y} = ${days}.`,
      ],
      stepsEn: [
        `Test x = 0, 1, 2, ... in ${a}x + ${b}y = ${E}.`,
        `Only x = ${x} makes ${E} − ${a}x divisible by ${b}, giving y = ${y}.`,
        `Total days = ${x} + ${y} = ${days}.`,
      ],
      hintsAr: [
        `افترض أنه أخذ ${a} دنانير في x يوماً و ${b} دنانير في y يوماً.`,
        `ابحث عن قيمة x التي تجعل (${E} − ${a}x) من مضاعفات ${b}.`,
        `اجمع x + y لإيجاد عدد الأيام الكلي.`,
      ],
      hintsEn: [
        `Let x be the days he got ${a} dinars and y the days he got ${b} dinars.`,
        `Find x so that ${E} − ${a}x is a multiple of ${b}.`,
        `Sum x + y for total days.`,
      ],
    };
  },
  solve(p) {
    const a = p.a as number;
    const b = p.b as number;
    const E = p.E as number;
    const { x, y } = solveUniqueLinearCombination(a, b, E);
    const days = x + y;
    if (p.mode === "authentic") return String(days * (a + b) - E);
    return String(days);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q16
const KSA_L4_T4_03 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-03",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number, number][] = [
      // [ratio k, uphillStep, totalJumps J] with (k+1) | J
      [3, 1, 2024], // d=506, u=1518, totalDist=3036 (exact 2024 Q16)
      [3, 1, 1200], // d=300, u=900, totalDist=1800
      [4, 1, 1000], // d=200, u=800, totalDist=1600
      [2, 2, 900], // d=300, u=600, totalDist=2400
      [3, 2, 800], // d=200, u=600, totalDist=2400
      [4, 2, 500], // d=100, u=400, totalDist=1600
    ];
    const [k, uStep, J] = rng.pick(cases);
    const downJumps = J / (k + 1);
    const upJumps = k * downJumps;
    const oneWay = upJumps * uStep;
    const totalDist = 2 * oneWay;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: totalDist,
        pedagogicalDistractors: [oneWay, J, J * 2, downJumps * uStep, totalDist + 200],
        minAllowed: 200,
        maxAllowed: 5000,
        formatAr: (v) => `${v} م`,
        formatEn: (v) => `${v} m`,
      });
      return {
        scenarioId: "authentic-2024-q16",
        promptAr: `يقفز الكنغر لأعلى جبل لمسافة معينة ثم يعود نازلاً المسافة نفسها على الطريق نفسه. المسافة التي يقطعها في كل قفزة نزولاً تساوي ${k} أمثال المسافة التي يقطعها في كل قفزة صعوداً. إذا كان يقطع ${uStep === 1 ? "متراً واحداً" : "مترين"} في كل قفزة صعوداً، وقام في المجمل بـ ${J} قفزةً، فما المسافة الكلية التي قطعها الكنغر بالأمتار في صعوده ونزوله؟`,
        promptEn: `A kangaroo jumps up a mountain and back down the same path. Each downhill jump covers ${k} times the distance of each uphill jump. Going uphill, it covers ${uStep} m per jump. In total it makes ${J} jumps. What is the total round-trip distance in meters?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `قفزة الصعود ${uStep} متر وقفزة النزول ${k * uStep} متر ومجموع القفزات ${J}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "صعود الجبل ونزوله",
            badgeEn: "Uphill & Downhill Jumps",
            lines: [
              `صعود: ${uStep} م/قفزة  |  نزول: ${k * uStep} م/قفزة`,
              `مجموع القفزات = ${J}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, k, uStep, J },
        summaryAr: `بما أن مسافة الصعود تساوي مسافة النزول، فإن عدد قفزات الصعود = ${k} × عدد قفزات النزول، إذن قفزات النزول = ${J} ÷ ${k + 1} = ${downJumps}، والمسافة الكلية = 2 × ${oneWay} = ${totalDist} م.`,
        summaryEn: `Uphill jumps = ${k} × downhill jumps, so downhill jumps = ${J}/${k + 1} = ${downJumps}, one-way = ${oneWay} m, total = ${totalDist} m.`,
        stepsAr: [
          `نرمز لقفزات النزول بـ d، فتكون قفزات الصعود ${k}d.`,
          `${k}d + d = ${J} ← ${k + 1}d = ${J} ← d = ${downJumps} قفزةً.`,
          `المسافة الكلية (صعوداً ونزولاً) = 2 × (${k * downJumps} × ${uStep}) = ${totalDist} متراً.`,
        ],
        stepsEn: [
          `Let downhill jumps = d, so uphill jumps = ${k}d.`,
          `(${k + 1})d = ${J} ⇒ d = ${downJumps}.`,
          `Total distance = 2 × ${oneWay} = ${totalDist} m.`,
        ],
        hintsAr: [
          `مسافة الصعود تساوي مسافة النزول، فما النسبة بين عدد قفزات الصعود وعدد قفزات النزول؟`,
          `اقسم ${J} على (${k} + 1) لإيجاد عدد قفزات النزول.`,
          `لا تنسَ ضرب مسافة الاتجاه الواحد في 2 لحساب الصعود والنزول معاً.`,
        ],
        hintsEn: [
          `Equal uphill and downhill distances mean uphill jumps = ${k} × downhill jumps.`,
          `Divide ${J} by ${k + 1} to get downhill jumps.`,
          `Double the one-way distance for the round trip.`,
        ],
      };
    }

    // Parallel mode: Find number of uphill jumps
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: upJumps,
      pedagogicalDistractors: [downJumps, J / 2, upJumps - 100, upJumps + 100, J - 100],
      minAllowed: 100,
      maxAllowed: 2500,
    });
    return {
      scenarioId: "parallel-uphill-jumps",
      promptAr: `يصعد كنغر طريقاً جبلياً ثم ينزل الطريق نفسه؛ طول قفزته نزولاً يساوي ${k} أمثال طول قفزته صعوداً. إذا كان مجموع قفزاته ذهاباً وإياباً هو ${J} قفزةً، فكم قفزةً قفزها الكنغر أثناء الصعود؟`,
      promptEn: `A kangaroo goes up and back down a mountain trail. Each downhill jump is ${k} times as long as an uphill jump. If it makes ${J} jumps in total, how many jumps did it make going uphill?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `طول قفزة النزول ${k} أمثال الصعود وإجمالي القفزات ${J}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "نسبة عدد القفزات",
          badgeEn: "Uphill Jump Count",
          lines: [`u = ${k}d  |  u + d = ${J}`, "u = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, k, uStep, J },
      summaryAr: `لدينا u = ${k}d و u + d = ${J}، ومنه d = ${downJumps} وعدد قفزات الصعود u = ${k} × ${downJumps} = ${upJumps}.`,
      summaryEn: `Since u = ${k}d and u + d = ${J}, d = ${downJumps} and u = ${upJumps}.`,
      stepsAr: [
        `كل قفزة نزول تقابل ${k} قفزات صعود، إذن مجموع النسب = ${k + 1}.`,
        `قفزات النزول = ${J} ÷ ${k + 1} = ${downJumps}، وقفزات الصعود = ${k} × ${downJumps} = ${upJumps}.`,
      ],
      stepsEn: [
        `Downhill jumps d = ${J} / ${k + 1} = ${downJumps}.`,
        `Uphill jumps u = ${k} × ${downJumps} = ${upJumps}.`,
      ],
      hintsAr: [
        `هل قفزات الصعود أكثر أم أقل من قفزات النزول؟`,
        `اقسم ${J} على (${k} + 1) لإيجاد قفزات النزول.`,
        `اضرب الناتج في ${k} لإيجاد قفزات الصعود.`,
      ],
      hintsEn: [
        `Shorter jumps mean more jumps uphill.`,
        `Divide ${J} by ${k + 1} for downhill jumps.`,
        `Multiply by ${k} for uphill jumps.`,
      ],
    };
  },
  solve(p) {
    const k = p.k as number;
    const uStep = p.uStep as number;
    const J = p.J as number;
    const downJumps = J / (k + 1);
    const upJumps = k * downJumps;
    return p.mode === "authentic" ? String(2 * upJumps * uStep) : String(upJumps);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q17
const KSA_L4_T4_04 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-04",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // Realizable cuts: [w1, w2, h1, h2]
    const cuts: [number, number, number, number][] = [
      [2, 5, 3, 7], // TL=10, TR=16, BL=18, BR=24 (exact 2024 Q17!)
      [3, 6, 4, 8], // TL=14, TR=20, BL=22, BR=28
      [2, 7, 4, 6], // TL=12, TR=22, BL=16, BR=26
      [3, 8, 2, 7], // TL=10, TR=20, BL=20, BR=30
      [4, 7, 3, 9], // TL=14, TR=20, BL=26, BR=32
      [2, 6, 5, 9], // TL=14, TR=22, BL=22, BR=30
    ];
    const [w1, w2, h1, h2] = rng.pick(cuts);
    const pTL = 2 * (w1 + h1);
    const pTR = 2 * (w2 + h1);
    const pBL = 2 * (w1 + h2);
    const pBR = 2 * (w2 + h2);
    const pLarge = 2 * (w1 + w2 + h1 + h2);

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: pTL,
        pedagogicalDistractors: [pTL - 2, pTL + 2, pTL + 4, pTL + 6, pBR - pTR],
        minAllowed: 4,
        maxAllowed: 36,
      });
      return {
        scenarioId: "authentic-2024-q17",
        promptAr: `يقطع حمد مستطيلاً كبيراً بخط أفقي وخط رأسي إلى أربعة مستطيلات أصغر. إذا كانت محيطات ثلاثة من هذه المستطيلات هي ${pTR} (أعلى اليمين) و ${pBL} (أسفل اليسار) و ${pBR} (أسفل اليمين)، فما محيط المستطيل الصغير الرابع (أعلى اليسار)؟`,
        promptEn: `Hamad cuts a large rectangle into four smaller rectangles with one horizontal and one vertical cut. Three of their perimeters are ${pTR} (top-right), ${pBL} (bottom-left), and ${pBR} (bottom-right). What is the perimeter of the top-left rectangle?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مستطيل مقسم لأربعة مستطيلات محيطاتها علامة استفهام و ${pTR} و ${pBL} و ${pBR}`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "محيطات المستطيلات الأربعة",
            captionEn: "Perimeters of the 4 Rectangles",
            headers: ["يسار", "يمين"],
            rows: [
              ["?", `${pTR}`],
              [`${pBL}`, `${pBR}`],
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, pTR, pBL, pBR },
        summaryAr: `مجموع محيطي أي مستطيلين متقابلين قطرياً يساوي محيط المستطيل الكبير، إذن ? + ${pBR} = ${pTR} + ${pBL} ومنه ? = ${pTL}.`,
        summaryEn: `Diagonally opposite rectangles have equal perimeter sums: ? + ${pBR} = ${pTR} + ${pBL} ⇒ ? = ${pTL}.`,
        stepsAr: [
          `محيط أعلى اليمين + محيط أسفل اليسار = ${pTR} + ${pBL} = ${pTR + pBL}.`,
          `هذا المجموع يساوي محيط أعلى اليسار + محيط أسفل اليمين (${pBR}).`,
          `إذن محيط المستطيل الرابع = ${pTR + pBL} − ${pBR} = ${pTL}.`,
        ],
        stepsEn: [
          `Top-right + bottom-left = ${pTR} + ${pBL} = ${pTR + pBL}.`,
          `Top-left = ${pTR + pBL} − ${pBR} = ${pTL}.`,
        ],
        hintsAr: [
          `قارن الأضلاع الأفقية والرأسية للمستطيلين المتقابلين قطرياً.`,
          `مجموع محيطي أعلى اليمين وأسفل اليسار يساوي محيط المستطيل الكبير كاملاً.`,
          `احسب ${pTR} + ${pBL} − ${pBR}.`,
        ],
        hintsEn: [
          `Add the widths and heights of diagonally opposite small rectangles.`,
          `Both diagonal pairs sum to the perimeter of the whole rectangle.`,
          `Compute ${pTR} + ${pBL} − ${pBR}.`,
        ],
      };
    }

    // Parallel mode: Find perimeter of the large outer rectangle
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: pLarge,
      pedagogicalDistractors: [pLarge - 4, pLarge + 4, pTR + pBR, pBL + pBR, pLarge - 2],
      minAllowed: 20,
      maxAllowed: 80,
    });
    return {
      scenarioId: "parallel-large-perimeter",
      promptAr: `قُسِّم مستطيل كبير بخط أفقي وخط رأسي إلى أربعة مستطيلات أصغر. إذا كانت محيطات ثلاثة منها هي ${pTR} (أعلى اليمين) و ${pBL} (أسفل اليسار) و ${pBR} (أسفل اليمين)، فما محيط المستطيل الكبير الأصلي؟`,
      promptEn: `A large rectangle is cut into four smaller rectangles with perimeters ${pTR} (top-right), ${pBL} (bottom-left), and ${pBR} (bottom-right). What is the perimeter of the original large rectangle?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مستطيل كبير مقسم لأربعة مستطيلات محيطاتها مجهول و ${pTR} و ${pBL} و ${pBR}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "محيط المستطيل الكبير = ؟",
          captionEn: "Perimeter of Large Rectangle = ?",
          headers: ["يسار", "يمين"],
          rows: [
            ["—", `${pTR}`],
            [`${pBL}`, `${pBR}`],
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, pTR, pBL, pBR },
      summaryAr: `محيط المستطيل الكبير يساوي مجموع محيطي أي مستطيلين متقابلين قطرياً، أي ${pTR} + ${pBL} = ${pLarge}.`,
      summaryEn: `The outer perimeter equals the sum of either diagonal pair: ${pTR} + ${pBL} = ${pLarge}.`,
      stepsAr: [
        `المستطيلان في أعلى اليمين وأسفل اليسار يغطيان معاً كامل العرض وكامل الارتفاع مرتين.`,
        `إذن محيط المستطيل الكبير = ${pTR} + ${pBL} = ${pLarge}.`,
      ],
      stepsEn: [
        `Top-right and bottom-left together contribute 2(w1+w2+h1+h2).`,
        `Outer perimeter = ${pTR} + ${pBL} = ${pLarge}.`,
      ],
      hintsAr: [
        `اجمع أطوال الأضلاع الأفقية والرأسية للمستطيلين المتقابلين قطرياً.`,
        `هل تحتاج لمعرفة محيط المستطيل الرابع أصلاً؟ لا!`,
        `اجمع ${pTR} + ${pBL}.`,
      ],
      hintsEn: [
        `Look at the diagonally opposite rectangles (${pTR} and ${pBL}).`,
        `Together their horizontal and vertical edges match the full outer perimeter.`,
        `Add ${pTR} + ${pBL}.`,
      ],
    };
  },
  solve(p) {
    const pTR = p.pTR as number;
    const pBL = p.pBL as number;
    const pBR = p.pBR as number;
    return p.mode === "authentic" ? String(pTR + pBL - pBR) : String(pTR + pBL);
  },
});

// Source: Kangaroo KSA 2024 Cadet Q18
const KSA_L4_T4_05 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-05",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Water makes up w1% fresh and w2% dried -> % decrease = 100*(w1-w2)/(100-w2)
      const cases: [number, number][] = [
        [80, 20], // 75% (exact 2024 Q18)
        [90, 50], // 80%
        [75, 50], // 50%
        [70, 25], // 60%
        [76, 20], // 70%
        [91, 10], // 90%
      ];
      const [w1, w2] = rng.pick(cases);
      const ans = (100 * (w1 - w2)) / (100 - w2);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [w1 - w2, ans - 5, ans + 5, ans - 10, Math.min(95, ans + 10)],
        minAllowed: 20,
        maxAllowed: 95,
        formatAr: (v) => `${v}%`,
        formatEn: (v) => `${v}%`,
      });
      return {
        scenarioId: "authentic-2024-q18",
        promptAr: `يشكّل الماء ${w1}% من كتلة الفطر الطازج، ولكن عند تجفيفه يشكّل الماء ${w2}% فقط من كتلة الفطر المجفف. ما النسبة المئوية للنقص في كتلة الفطر أثناء التجفيف؟`,
        promptEn: `Water makes up ${w1}% of the mass of fresh mushrooms, but only ${w2}% of the mass of dried mushrooms. By what percentage does the mass decrease during drying?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `نسبة الماء في الفطر الطازج ${w1} بالمئة وفي المجفف ${w2} بالمئة`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "مفارقة تجفيف الفطر",
            badgeEn: "Mushroom Drying Percentage",
            lines: [`طازج: ${w1}% ماء ، ${100 - w1}% مادة جافة`, `مجفف: ${w2}% ماء ، ${100 - w2}% مادة جافة`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, w1, w2 },
        summaryAr: `في 100 جم طازج توجد ${100 - w1} جم مادة جافة ثابتة، وتمثل ${100 - w2}% من الكتلة المجففة، فتكون الكتلة المجففة ${100 - ans} جم والنقص ${ans}%.`,
        summaryEn: `In 100 g fresh mushrooms, ${100 - w1} g is dry matter, which is ${100 - w2}% of the dried mass (${100 - ans} g), so mass drops by ${ans}%.`,
        stepsAr: [
          `افترض 100 جم فطراً طازجاً؛ كتلة المادة الجافة = ${100 - w1} جم ولا تتغير بالتجفيف.`,
          `هذه الـ ${100 - w1} جم تمثل ${100 - w2}% من الفطر المجفف، إذن كتلته الكلية = ${100 - w1} ÷ (${100 - w2}/100) = ${100 - ans} جم.`,
          `نسبة النقص = 100% − ${100 - ans}% = ${ans}%.`,
        ],
        stepsEn: [
          `Start with 100 g fresh: dry mass = ${100 - w1} g (unchanged).`,
          `Dried total mass = ${100 - w1} / ${(100 - w2) / 100} = ${100 - ans} g.`,
          `Percentage decrease = ${ans}%.`,
        ],
        hintsAr: [
          `احذر من طرح النسبتين (${w1}% − ${w2}%)؛ الكمية الثابتة هي المادة الجافة!`,
          `افترض وجود 100 جم من الفطر الطازج، كم كتلة المادة الجافة فيها؟`,
          `اقسم كتلة المادة الجافة على نسبتها الجديدة (${100 - w2}%) لإيجاد الكتلة المجففة.`,
        ],
        hintsEn: [
          `Do not simply subtract ${w1}% − ${w2}%! Track the dry matter.`,
          `In 100 g fresh, dry matter is ${100 - w1} g.`,
          `Divide ${100 - w1} by ${(100 - w2) / 100} to get the dried mass.`,
        ],
      };
    }

    // Parallel mode: Given M kg fresh mushrooms, find dried mass in kg
    const cases: [number, number, number][] = [
      [40, 80, 20], // 10 kg
      [60, 75, 50], // 30 kg
      [50, 90, 50], // 10 kg
      [80, 70, 25], // 32 kg
      [100, 76, 20], // 30 kg
      [45, 80, 10], // 10 kg
    ];
    const [M, w1, w2] = rng.pick(cases);
    const ans = (M * (100 - w1)) / (100 - w2);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans + 2, ans + 5, (M * (100 - w1)) / 100, M - ans],
      minAllowed: 4,
      maxAllowed: 80,
      formatAr: (v) => `${v} كجم`,
      formatEn: (v) => `${v} kg`,
    });
    return {
      scenarioId: "parallel-dried-mass",
      promptAr: `لدينا ${M} كجم من الفاكهة الطازجة يشكّل الماء فيها ${w1}%. بعد تجفيفها أصبح الماء يشكّل ${w2}% فقط من كتلتها. كم كيلوجراماً أصبحت كتلة الفاكهة بعد التجفيف؟`,
      promptEn: `We have ${M} kg of fresh fruit containing ${w1}% water. After drying, water makes up ${w2}% of its mass. What is the mass of the dried fruit in kg?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${M} كيلوجرام فاكهة بنسبة ماء ${w1} بالمئة تصبح نسبة مائها ${w2} بالمئة`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "الكتلة بعد التجفيف",
          badgeEn: "Mass After Drying",
          lines: [`الكتلة الطازجة = ${M} كجم (${w1}% ماء)`, `المجفف (${w2}% ماء) = ? كجم`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, M, w1, w2 },
      summaryAr: `كتلة المادة الجافة = ${(M * (100 - w1)) / 100} كجم، وهي تمثل ${100 - w2}% من الكتلة المجففة، فتكون الكتلة المجففة = ${ans} كجم.`,
      summaryEn: `Dry mass is ${(M * (100 - w1)) / 100} kg, which is ${100 - w2}% of the dried weight, giving ${ans} kg.`,
      stepsAr: [
        `المادة الجافة = ${M} × ${100 - w1}% = ${(M * (100 - w1)) / 100} كجم.`,
        `الكتلة بعد التجفيف = ${(M * (100 - w1)) / 100} ÷ (${100 - w2}/100) = ${ans} كجم.`,
      ],
      stepsEn: [
        `Dry mass = ${M} × ${100 - w1}% = ${(M * (100 - w1)) / 100} kg.`,
        `Dried mass = ${(M * (100 - w1)) / 100} / ${(100 - w2) / 100} = ${ans} kg.`,
      ],
      hintsAr: [
        `احسب كتلة الجزء غير المائي (المادة الجافة) في ${M} كجم.`,
        `المادة الجافة لا تتبخر، وتساوي ${(M * (100 - w1)) / 100} كجم.`,
        `تمثل هذه الكتلة ${100 - w2}% من الفاكهة المجففة.`,
      ],
      hintsEn: [
        `Find the mass of dry solid in ${M} kg.`,
        `Dry solid remains ${(M * (100 - w1)) / 100} kg.`,
        `It now makes up ${100 - w2}% of the dried fruit.`,
      ],
    };
  },
  solve(p) {
    const w1 = p.w1 as number;
    const w2 = p.w2 as number;
    if (p.mode === "authentic") {
      return String((100 * (w1 - w2)) / (100 - w2));
    }
    return String(((p.M as number) * (100 - w1)) / (100 - w2));
  },
});

// Source: Kangaroo KSA 2023 Cadet Q12
const KSA_L4_T4_06 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-06",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number, number][] = [
      // [topGap g, bottomEnd a, bottomMid b] -> r = a + b/2 - g
      [12, 22, 16], // r = 18, AB = 132 (exact 2023 Q12)
      [10, 18, 14], // r = 15, AB = 110
      [14, 24, 12], // r = 16, AB = 124
      [8, 16, 12], // r = 14, AB = 100
      [15, 25, 20], // r = 20, AB = 150
      [11, 20, 18], // r = 18 -> use [9, 17, 16] => r = 16, AB = 114
      [9, 17, 16], // r = 16, AB = 114
    ];
    const [g, a, b] = rng.pick(cases);
    const r = a + b / 2 - g;
    const totalLen = 6 * r + 2 * g;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: r,
        pedagogicalDistractors: [2 * r, g, b, a, r - 2],
        minAllowed: 6,
        maxAllowed: 50,
      });
      return {
        scenarioId: "authentic-2023-q12",
        promptAr: `رُسمت خمسة أنصاف دوائر متطابقة على خط مستقيم واحد؛ ثلاثة منها فوق الخط وتفصل بين كل اثنين متجاورين مسافة ${g}، واثنان تحت الخط بحيث يبعد كل منهما مسافة ${a} عن أقرب طرف للقطعة الكلية وتفصل بينهما مسافة ${b}. ما طول نصف قطر كل نصف دائرة؟`,
        promptEn: `Five equal semicircles lie along a straight line segment: 3 above with two gaps of ${g} between them, and 2 below with outer segments of ${a} at each end and a middle gap of ${b}. What is the radius of each semicircle?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `معادلة أطوال خمسة أنصاف دوائر: فوق 3 أقطار وفجوتان ${g}، وتحت قطران وطرفان ${a} ووسط ${b}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "خمسة أنصاف دوائر متطابقة",
            badgeEn: "Five Equal Semicircles",
            lines: [
              `أعلى: 2r + ${g} + 2r + ${g} + 2r`,
              `أسفل: ${a} + 2r + ${b} + 2r + ${a}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, g, a, b },
        summaryAr: `بمساواة الطول الكلي من الأعلى والأسفل: 6r + ${2 * g} = 4r + ${2 * a + b} ← 2r = ${2 * r} ← r = ${r}.`,
        summaryEn: `Equating top and bottom lengths: 6r + ${2 * g} = 4r + ${2 * a + b} ⇒ 2r = ${2 * r} ⇒ r = ${r}.`,
        stepsAr: [
          `الطول من الأعلى = 6r + 2 × ${g} = 6r + ${2 * g}.`,
          `الطول من الأسفل = 4r + ${a} + ${b} + ${a} = 4r + ${2 * a + b}.`,
          `بطرح 4r و ${2 * g} من الطرفين: 2r = ${2 * r}، إذن نصف القطر r = ${r}.`,
        ],
        stepsEn: [
          `Top length = 6r + ${2 * g}.`,
          `Bottom length = 4r + ${2 * a + b}.`,
          `Solving 2r = ${2 * r} gives r = ${r}.`,
        ],
        hintsAr: [
          `قطر كل نصف دائرة يساوي 2r.`,
          `اكتب طول القطعة المستقيمة الكلية بطريقتين: من الأعلى ومن الأسفل.`,
          `لا تنسَ القسمة على 2 لتحصل على نصف القطر r وليس القطر 2r.`,
        ],
        hintsEn: [
          `Each semicircle has diameter 2r.`,
          `Set top length = bottom length.`,
          `Divide the diameter 2r by 2 to get radius r.`,
        ],
      };
    }

    // Parallel mode: Ask for total length AB
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: totalLen,
      pedagogicalDistractors: [totalLen - 2 * g, totalLen - r, totalLen + r, totalLen + 10, totalLen - 10],
      minAllowed: 60,
      maxAllowed: 200,
    });
    return {
      scenarioId: "parallel-total-segment",
      promptAr: `رُسمت خمسة أنصاف دوائر متطابقة على قطعة مستقيمة AB؛ ثلاثة منها فوق AB تفصل بينها فجوتان طول كل منهما ${g}، واثنان تحت AB بمسافة ${a} من كل طرف ومسافة ${b} بينهما. ما الطول الكلي للقطعة المستقيمة AB؟`,
      promptEn: `Five equal semicircles sit on segment AB: 3 above separated by two gaps of ${g}, and 2 below with ${a} at each end and ${b} between them. What is the total length of AB?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `حساب طول القطعة AB من خمسة أنصاف دوائر`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "طول القطعة المستقيمة الكلية",
          badgeEn: "Total Segment Length AB",
          lines: [
            `AB = 6r + ${2 * g} = 4r + ${2 * a + b}`,
            "AB = ?",
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, g, a, b },
      summaryAr: `أولاً نجد القطر 2r = ${2 * a + b} − ${2 * g} = ${2 * r}، ثم الطول الكلي AB = 3 × ${2 * r} + ${2 * g} = ${totalLen}.`,
      summaryEn: `Diameter 2r = ${2 * a + b} − ${2 * g} = ${2 * r}, so AB = 3(${2 * r}) + ${2 * g} = ${totalLen}.`,
      stepsAr: [
        `من 6r + ${2 * g} = 4r + ${2 * a + b} نجد 2r = ${2 * r}.`,
        `إذن AB = 3 × (2r) + ${2 * g} = ${6 * r} + ${2 * g} = ${totalLen}.`,
      ],
      stepsEn: [
        `From 6r + ${2 * g} = 4r + ${2 * a + b}, we get 2r = ${2 * r}.`,
        `Thus AB = 3(${2 * r}) + ${2 * g} = ${totalLen}.`,
      ],
      hintsAr: [
        `أوجد طول القطر 2r أولاً بمساواة الطول العلوي والسفلي.`,
        `القطر 2r = ${2 * r}.`,
        `عوّض في 3 × (2r) + ${2 * g}.`,
      ],
      hintsEn: [
        `First solve for the diameter 2r.`,
        `2r = ${2 * r}.`,
        `Substitute into 3(2r) + ${2 * g}.`,
      ],
    };
  },
  solve(p) {
    const g = p.g as number;
    const a = p.a as number;
    const b = p.b as number;
    const r = a + b / 2 - g;
    return p.mode === "authentic" ? String(r) : String(6 * r + 2 * g);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q16
const KSA_L4_T4_07 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-07",
  axis: "SPA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const alphas = [40, 30, 50, 60, 70, 80, 20];
    const alpha = rng.pick(alphas);
    const baseAngle = (180 - alpha) / 2;
    const obtuseAngle = 180 - baseAngle;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: baseAngle,
        pedagogicalDistractors: [baseAngle - 15, baseAngle - 10, baseAngle - 5, baseAngle + 5, alpha],
        minAllowed: 30,
        maxAllowed: 85,
        formatAr: (v) => `${v}°`,
        formatEn: (v) => `${v}°`,
      });
      return {
        scenarioId: "authentic-2023-q16",
        promptAr: `المثلث ABC متطابق الضلعين فيه BA = BC وقياس زاوية الرأس ∠ABC = ${alpha}°. تقع النقطتان D و E على الضلعين AB و BC على الترتيب وتتقاطع القطعتان AE و CD في النقطة F، بحيث كانت الزاويتان ∠EAB و ∠DCA متساويتين في القياس. ما قياس الزاوية الحادة ∠CFE؟`,
        promptEn: `Triangle ABC is isosceles with BA = BC and ∠ABC = ${alpha}°. Points D on AB and E on BC satisfy ∠EAB = ∠DCA, with AE and CD meeting at F. What is the size of angle ∠CFE?`,
        visual: {
          component: "AngleFigure",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مثلث متطابق الضلعين زاوية رأسه ${alpha} درجة وزاويتان داخليتان متساويتان`,
          preserveLtrCoordinates: true,
          data: {
            figure: "isosceles-tri",
            labels: [`${alpha}°`, "A", "C"],
            captionAr: `BA = BC ، ∠EAB = ∠DCA ، ∠CFE = ?`,
            captionEn: `BA = BC, ∠EAB = ∠DCA, ∠CFE = ?`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, alpha },
        summaryAr: `زاوية القاعدة ∠CAB = (180° − ${alpha}°) ÷ 2 = ${baseAngle}°. في المثلث FAC، ∠CFE خارجة عنه فتساوي ∠FAC + ∠FCA = (${baseAngle}° − θ) + θ = ${baseAngle}°.`,
        summaryEn: `Base angle ∠CAB = (180° − ${alpha}°)/2 = ${baseAngle}°. Exterior angle ∠CFE = ∠FAC + ∠FCA = (${baseAngle}° − θ) + θ = ${baseAngle}°.`,
        stepsAr: [
          `لأن BA = BC فإن ∠CAB = ∠BCA = (180° − ${alpha}°) ÷ 2 = ${baseAngle}°.`,
          `نفرض ∠EAB = ∠DCA = θ، فيكون ∠FAC = ${baseAngle}° − θ.`,
          `الزاوية ∠CFE خارجة عن المثلث FAC، إذن ∠CFE = ∠FAC + ∠FCA = (${baseAngle}° − θ) + θ = ${baseAngle}°.`,
        ],
        stepsEn: [
          `Base angles ∠CAB = ∠BCA = (180° − ${alpha}°)/2 = ${baseAngle}°.`,
          `Let ∠EAB = ∠DCA = θ, so ∠FAC = ${baseAngle}° − θ.`,
          `Exterior angle ∠CFE = (${baseAngle}° − θ) + θ = ${baseAngle}°.`,
        ],
        hintsAr: [
          `احسب قياس زاويتي القاعدة ∠CAB و ∠BCA أولاً.`,
          `ارمز لقياس الزاويتين المتساويتين ∠EAB و ∠DCA بالرمز θ.`,
          `استخدم خاصية الزاوية الخارجة للمثلث FAC عند الرأس F.`,
        ],
        hintsEn: [
          `Compute the base angles of isosceles △ABC first.`,
          `Let θ = ∠EAB = ∠DCA.`,
          `Use the exterior angle theorem on △FAC at vertex F.`,
        ],
      };
    }

    // Parallel mode: Find the obtuse interior angle ∠AFC = 180 - baseAngle = 90 + alpha/2
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: obtuseAngle,
      pedagogicalDistractors: [baseAngle, obtuseAngle - 10, obtuseAngle + 10, 180 - alpha, obtuseAngle - 5],
      minAllowed: 95,
      maxAllowed: 155,
      formatAr: (v) => `${v}°`,
      formatEn: (v) => `${v}°`,
    });
    return {
      scenarioId: "parallel-obtuse-afc",
      promptAr: `في المثلث المتطابق الضلعين ABC حيث BA = BC و ∠ABC = ${alpha}°، تقع D على AB و E على BC وتتقاطع AE مع CD في F بحيث ∠EAB = ∠DCA. ما قياس الزاوية المنفرجة ∠AFC؟`,
      promptEn: `In isosceles triangle ABC with BA = BC and ∠ABC = ${alpha}°, segments AE and CD intersect at F with ∠EAB = ∠DCA. What is the measure of the obtuse angle ∠AFC?`,
      visual: {
        component: "AngleFigure",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مثلث متطابق الضلعين زاوية رأسه ${alpha} درجة والمطلوب الزاوية المنفرجة AFC`,
        preserveLtrCoordinates: true,
        data: {
          figure: "isosceles-tri",
          labels: [`${alpha}°`, "A", "C"],
          captionAr: `BA = BC ، ∠EAB = ∠DCA ، ∠AFC = ?`,
          captionEn: `BA = BC, ∠EAB = ∠DCA, ∠AFC = ?`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, alpha },
      summaryAr: `في المثلث FAC مجموع الزاويتين ∠FAC + ∠FCA = ${baseAngle}°، إذن ∠AFC = 180° − ${baseAngle}° = ${obtuseAngle}°.`,
      summaryEn: `In △FAC, ∠FAC + ∠FCA = ${baseAngle}°, so ∠AFC = 180° − ${baseAngle}° = ${obtuseAngle}°.`,
      stepsAr: [
        `زاوية القاعدة = (180° − ${alpha}°) ÷ 2 = ${baseAngle}°.`,
        `∠FAC + ∠FCA = (${baseAngle}° − θ) + θ = ${baseAngle}°.`,
        `إذن ∠AFC = 180° − ${baseAngle}° = ${obtuseAngle}°.`,
      ],
      stepsEn: [
        `Base angle = ${baseAngle}°.`,
        `In △FAC, ∠FAC + ∠FCA = ${baseAngle}°.`,
        `∠AFC = 180° − ${baseAngle}° = ${obtuseAngle}°.`,
      ],
      hintsAr: [
        `مجموع زاويتي القاعدة في المثلث ABC هو 180° − ${alpha}°.`,
        `في المثلث FAC، يُلغي الرمز θ نفسه عند جمع ∠FAC و ∠FCA.`,
        `اطرح ${baseAngle}° من 180°.`,
      ],
      hintsEn: [
        `Find the base angle of △ABC first.`,
        `Notice θ cancels in ∠FAC + ∠FCA.`,
        `Subtract ${baseAngle}° from 180°.`,
      ],
    };
  },
  solve(p) {
    const alpha = p.alpha as number;
    const base = (180 - alpha) / 2;
    return p.mode === "authentic" ? String(base) : String(180 - base);
  },
});

// Source: Kangaroo KSA 2023 Cadet Q20
const KSA_L4_T4_08 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-08",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // Sum of N consecutive integers is N -> largest is (N+1)/2 -> sum of digits
      const oddNs = [2023, 2025, 2027, 2029, 2031, 2035];
      const N = rng.pick(oddNs);
      const largest = (N + 1) / 2;
      const ans = sumDigits(largest);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 1, ans + 1, ans + 2, ans + 3, ans + 4],
        minAllowed: 2,
        maxAllowed: 20,
      });
      return {
        scenarioId: "authentic-2023-q20",
        promptAr: `مجموع ${N} عدداً صحيحاً متتالياً يساوي ${N}. ما مجموع أرقام أكبر عدد من هذه الأعداد الصحيحة؟`,
        promptEn: `The sum of ${N} consecutive integers is ${N}. What is the sum of the digits of the largest of these integers?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مجموع ${N} عدداً صحيحاً متتالياً يساوي ${N}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الأعداد الصحيحة المتتالية",
            badgeEn: "Consecutive Integers Sum",
            lines: [`مجموع ${N} عدداً متتالياً = ${N}`, "مجموع أرقام أكبر عدد = ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, N },
        summaryAr: `متوسط الأعداد الـ ${N} هو ${N} ÷ ${N} = 1 (وهو العدد الأوسط)، إذن أكبر عدد = 1 + (${N} − 1)/2 = ${largest}، ومجموع أرقامه = ${ans}.`,
        summaryEn: `The middle (average) integer is ${N}/${N} = 1, so the largest is 1 + (${N}−1)/2 = ${largest}, with digit sum ${ans}.`,
        stepsAr: [
          `بما أن عدد الأعداد فردي (${N}) فإن العدد الأوسط يساوي المتوسط = ${N} ÷ ${N} = 1.`,
          `يوجد (${N} − 1) ÷ 2 = ${(N - 1) / 2} عدداً أكبر من 1، إذن أكبر عدد = 1 + ${(N - 1) / 2} = ${largest}.`,
          `مجموع أرقام ${largest} يساوي ${ans}.`,
        ],
        stepsEn: [
          `Middle integer = average = ${N} / ${N} = 1.`,
          `Largest integer = 1 + ${(N - 1) / 2} = ${largest}.`,
          `Sum of digits of ${largest} = ${ans}.`,
        ],
        hintsAr: [
          `تذكّر أن الأعداد الصحيحة المتتالية يمكن أن تشمل أعداداً سالبةً وصفراً!`,
          `ما المتوسط الحسابي (العدد الأوسط) لـ ${N} عدداً مجموعها ${N}؟`,
          `أضف (${N} − 1) ÷ 2 إلى العدد الأوسط (1) ثم اجمع أرقام الناتج.`,
        ],
        hintsEn: [
          `Consecutive integers can include negative numbers and 0.`,
          `The middle term equals the average: ${N}/${N} = 1.`,
          `Add (${N} − 1)/2 to 1, then sum the digits.`,
        ],
      };
    }

    // Parallel mode: Sum of N consecutive integers is c * N -> find the largest integer directly
    const cases: [number, number][] = [
      [21, 3], // 3 + 10 = 13
      [31, 4], // 4 + 15 = 19
      [45, 2], // 2 + 22 = 24
      [51, 5], // 5 + 25 = 30
      [35, 3], // 3 + 17 = 20
      [61, 4], // 4 + 30 = 34
    ];
    const [N, c] = rng.pick(cases);
    const S = c * N;
    const ans = c + (N - 1) / 2;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 1, ans + 1, ans - c, ans + 2, (N + 1) / 2],
      minAllowed: 8,
      maxAllowed: 50,
    });
    return {
      scenarioId: "parallel-find-largest",
      promptAr: `مجموع ${N} عدداً صحيحاً متتالياً يساوي ${S}. ما قيمة أكبر عدد من بين هذه الأعداد الصحيحة؟`,
      promptEn: `The sum of ${N} consecutive integers is ${S}. What is the largest of these integers?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `مجموع ${N} عدداً صحيحاً متتالياً يساوي ${S}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "أكبر عدد في المتتالية",
          badgeEn: "Largest Consecutive Integer",
          lines: [`مجموع ${N} عدداً متتالياً = ${S}`, "أكبر عدد = ?"],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, N, S },
      summaryAr: `العدد الأوسط = ${S} ÷ ${N} = ${c}، وبإضافة (${N} − 1) ÷ 2 = ${(N - 1) / 2} نجد أن أكبر عدد هو ${ans}.`,
      summaryEn: `Middle integer = ${S}/${N} = ${c}, so largest = ${c} + ${(N - 1) / 2} = ${ans}.`,
      stepsAr: [
        `المتوسط الحسابي (العدد الأوسط) = ${S} ÷ ${N} = ${c}.`,
        `أكبر عدد = ${c} + (${N} − 1) ÷ 2 = ${ans}.`,
      ],
      stepsEn: [
        `Middle term = ${S} / ${N} = ${c}.`,
        `Largest term = ${c} + ${(N - 1) / 2} = ${ans}.`,
      ],
      hintsAr: [
        `اقسم المجموع (${S}) على عدد الأعداد (${N}) لإيجاد العدد الأوسط.`,
        `العدد الأوسط هو ${c}.`,
        `كم خطوةً تفصل العدد الأوسط عن أكبر عدد؟ (${(N - 1) / 2}).`,
      ],
      hintsEn: [
        `Divide ${S} by ${N} to find the middle integer.`,
        `The middle integer is ${c}.`,
        `Add ${(N - 1) / 2} to reach the largest.`,
      ],
    };
  },
  solve(p) {
    const N = p.N as number;
    if (p.mode === "authentic") {
      return String(sumDigits((N + 1) / 2));
    }
    const c = (p.S as number) / N;
    return String(c + (N - 1) / 2);
  },
});

// Source: Kangaroo KSA 2022 Cadet Q13
const KSA_L4_T4_09 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-09",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    // [eldest a, middle b, youngest c] all distinct, 3|(a+b+c), same parity so pair averages are integers
    const triples: [number, number, number][] = [
      [16, 8, 6], // M=10, p1=12, p2=11 (exact 2022 Q13!)
      [18, 12, 6], // M=12, p1=15, p2=12
      [20, 10, 6], // M=12, p1=15, p2=13
      [19, 13, 7], // M=13, p1=16, p2=13
      [22, 14, 6], // M=14, p1=18, p2=14
      [17, 11, 5], // M=11, p1=14, p2=11
    ];
    const [a, b, c] = rng.pick(triples);
    const M = (a + b + c) / 3;
    const p1 = (a + c) / 2;
    const p2 = (a + b) / 2;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: a,
        pedagogicalDistractors: [M, p1, p2, a - 2, a + 2],
        minAllowed: 8,
        maxAllowed: 30,
      });
      return {
        scenarioId: "authentic-2022-q13",
        promptAr: `متوسط أعمار ثلاث أخوات أعمارهن مختلفة هو ${arCount(M, AR_NOUNS.year)}. إذا كان متوسط عمري إحدى المجموعات الثنائية منهن هو ${p1} سنةً ومتوسط عمري مجموعة ثنائية أخرى هو ${p2} سنةً، فما عمر الأخت الكبرى؟`,
        promptEn: `Three sisters of different ages have an average age of ${M}. Two pairs of sisters have average ages ${p1} and ${p2}. What is the age of the eldest sister?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `متوسط ثلاث أخوات ${M} ومتوسط زوجين منهن ${p1} و ${p2}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "متوسط أعمار الأخوات",
            badgeEn: "Sisters' Average Ages",
            lines: [
              `(a + b + c) ÷ 3 = ${M}`,
              `متوسط زوجين: ${p1} و ${p2}`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, M, p1, p2 },
        summaryAr: `مجموع الأعمار الثلاثة = ${3 * M}. مجموعا الزوجين = ${2 * p1} و ${2 * p2}، إذن الأختان الأخريان عمراهما ${3 * M - 2 * p1} و ${3 * M - 2 * p2}، وعمر الكبرى = ${a} سنةً.`,
        summaryEn: `Total sum is ${3 * M}. Pair sums are ${2 * p1} and ${2 * p2}, giving ages ${b}, ${c}, and eldest ${a}.`,
        stepsAr: [
          `مجموع الأعمار الثلاثة = 3 × ${M} = ${3 * M}.`,
          `مجموعا الزوجين المعطيين = ${2 * p1} و ${2 * p2}، فتكون الأختان المتبقيتان ${3 * M - 2 * p1} و ${3 * M - 2 * p2}.`,
          `عمر الأخت المشتركة (الكبرى) = ${3 * M} − ${b} − ${c} = ${a}.`,
        ],
        stepsEn: [
          `a + b + c = 3 × ${M} = ${3 * M}.`,
          `Two sisters have ages ${3 * M} − ${2 * p1} = ${b} and ${3 * M} − ${2 * p2} = ${c}.`,
          `Eldest sister = ${3 * M} − ${b} − ${c} = ${a}.`,
        ],
        hintsAr: [
          `احسب مجموع الأعمار الثلاثة أولاً: 3 × ${M}.`,
          `مجموع كل زوج يساوي ضعف متوسطه.`,
          `اطرح مجموع كل زوج من ${3 * M} لمعرفة عمر الأخت الثالثة.`,
        ],
        hintsEn: [
          `Total sum = 3 × ${M} = ${3 * M}.`,
          `Pair sums are 2 × ${p1} and 2 × ${p2}.`,
          `Subtract each pair sum from ${3 * M}.`,
        ],
      };
    }

    // Parallel mode: Find the age of the youngest sister
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: c,
      pedagogicalDistractors: [b, c - 1, c + 1, c + 2, M],
      minAllowed: 2,
      maxAllowed: 20,
    });
    return {
      scenarioId: "parallel-youngest-sister",
      promptAr: `متوسط أعمار ثلاث أخوات هو ${arCount(M, AR_NOUNS.year)}. وعند تقسيمهن في أزواج كان متوسطا زوجين منهما ${p1} و ${p2} سنةً. ما عمر الأخت الصغرى؟`,
      promptEn: `Three sisters have average age ${M}. Two pairs among them have average ages ${p1} and ${p2}. What is the age of the youngest sister?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `متوسط الأعمار الثلاثة ${M} ومتوسطا زوجين ${p1} و ${p2} والمطلوب الصغرى`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "عمر الأخت الصغرى",
          badgeEn: "Youngest Sister's Age",
          lines: [
            `a + b + c = ${3 * M}`,
            `زوجان: ${2 * p1} و ${2 * p2}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, M, p1, p2 },
      summaryAr: `بطرح مجموع الزوج الأكبر (${2 * p2}) من المجموع الكلي (${3 * M}) نحصل مباشرةً على عمر الأخت الصغرى = ${c} سنوات.`,
      summaryEn: `Subtracting the larger pair sum (${2 * p2}) from the total (${3 * M}) gives the youngest age: ${c}.`,
      stepsAr: [
        `مجموع الأعمار الثلاثة = 3 × ${M} = ${3 * M}.`,
        `أكبر زوج مجموعه = 2 × ${p2} = ${2 * p2}، إذن عمر الصغرى = ${3 * M} − ${2 * p2} = ${c}.`,
      ],
      stepsEn: [
        `Total = 3 × ${M} = ${3 * M}.`,
        `Youngest = ${3 * M} − 2 × ${p2} = ${c}.`,
      ],
      hintsAr: [
        `احسب مجموع الأعمار الثلاثة = ${3 * M}.`,
        `الأخت المستبعدة من الزوج ذي المتوسط الأكبر (${p2}) هي الأخت الصغرى.`,
        `اطرح 2 × ${p2} من ${3 * M}.`,
      ],
      hintsEn: [
        `Total sum is ${3 * M}.`,
        `The sister left out of the highest-average pair is the youngest.`,
        `Compute ${3 * M} − ${2 * p2}.`,
      ],
    };
  },
  solve(p) {
    const M = p.M as number;
    const p1 = p.p1 as number;
    const p2 = p.p2 as number;
    const x1 = 3 * M - 2 * p1;
    const x2 = 3 * M - 2 * p2;
    const x3 = 3 * M - x1 - x2;
    return p.mode === "authentic"
      ? String(Math.max(x1, x2, x3))
      : String(Math.min(x1, x2, x3));
  },
});

// Source: Kangaroo KSA 2025 Cadet Q15 & 2022 Cadet Q15
const KSA_L4_T4_10 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-10",
  axis: "TIM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2025 Q15: Treadmill elapsed & remaining stopwatches -> when do they match? (sum / 2)
      const cases: [number, number, number, number][] = [
        // [m1, s1, m2, s2] with total seconds even
        [14, 58, 21, 32], // 36:30 / 2 = 18:15 (exact 2025 Q15!)
        [12, 40, 19, 50], // 32:30 / 2 = 16:15
        [16, 24, 23, 56], // 40:20 / 2 = 20:10
        [11, 35, 18, 45], // 30:20 / 2 = 15:10
        [15, 48, 22, 12], // 38:00 / 2 = 19:00
        [13, 22, 24, 58], // 38:20 / 2 = 19:10
      ];
      const [m1, s1, m2, s2] = rng.pick(cases);
      const t1 = m1 * 60 + s1;
      const t2 = m2 * 60 + s2;
      const mid = (t1 + t2) / 2;
      const correctStr = formatMinSec(mid);
      const distractorVals = [mid - 15, mid - 3, mid + 5, mid + 15];
      const { options, correctOptionId } = buildFiveChoiceOptions({
        rng,
        correct: { canonicalValue: correctStr, labelAr: correctStr, labelEn: correctStr },
        distractors: distractorVals.map((v) => {
          const st = formatMinSec(v);
          return { canonicalValue: st, labelAr: st, labelEn: st };
        }),
      });
      return {
        scenarioId: "authentic-2025-q15",
        promptAr: `يتدرب مالك على جهاز المشي ويراقب ساعتي توقيت؛ الأولى تُظهر الوقت المنقضي (${formatMinSec(t1)}) والثانية تُظهر الوقت المتبقي حتى نهاية التدريب (${formatMinSec(t2)}). في لحظة معينة تُظهر الساعتان القراءة نفسها. ماذا ستُظهران في تلك اللحظة؟`,
        promptEn: `Malek watches two treadmill stopwatches: elapsed time shows ${formatMinSec(t1)} and remaining time shows ${formatMinSec(t2)}. At some moment both show the exact same reading. What do they show then?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `ساعتان على جهاز المشي: المنقضي ${formatMinSec(t1)} والمتبقي ${formatMinSec(t2)}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "ساعتا التوقيت على جهاز المشي",
            badgeEn: "Treadmill Stopwatches",
            lines: [`${formatMinSec(t1)}  |  ${formatMinSec(t2)}`, "?  |  ?"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, t1, t2 },
        summaryAr: `مدة التدريب الكلية = ${formatMinSec(t1)} + ${formatMinSec(t2)} = ${formatMinSec(t1 + t2)}، وعندما تتساوى الساعتان تكون كل منهما عند نصف المدة تماماً، أي ${correctStr}.`,
        summaryEn: `Total session length is ${formatMinSec(t1 + t2)}, so both match at half the duration: ${correctStr}.`,
        stepsAr: [
          `نجمع القراءتين لإيجاد مدة التدريب الكلية: ${formatMinSec(t1)} + ${formatMinSec(t2)} = ${formatMinSec(t1 + t2)}.`,
          `تتساوى الساعتان عند منتصف الجلسة: ${formatMinSec(t1 + t2)} ÷ 2 = ${correctStr}.`,
        ],
        stepsEn: [
          `Total session = ${formatMinSec(t1)} + ${formatMinSec(t2)} = ${formatMinSec(t1 + t2)}.`,
          `Midpoint = ${correctStr}.`,
        ],
        hintsAr: [
          `مجموع الوقت المنقضي والوقت المتبقي ثابت دائماً ويساوي مدة التدريب الكلية.`,
          `اجمع ${formatMinSec(t1)} و ${formatMinSec(t2)}.`,
          `اقسم المجموع على 2.`,
        ],
        hintsEn: [
          `Elapsed + remaining always equals the total session duration.`,
          `Add ${formatMinSec(t1)} and ${formatMinSec(t2)}.`,
          `Divide the total by 2.`,
        ],
      };
    }

    // Parallel mode (2022 Q15): Two clocks gaining g and losing l min/hr -> find exact setting time HH:MM
    const cases: { g: number; l: number; slowMin: number; fastMin: number }[] = [
      { g: 1, l: 2, slowMin: 11 * 60, fastMin: 12 * 60 }, // H=20, set=15:40 (exact 2022 Q15!)
      { g: 2, l: 1, slowMin: 10 * 60, fastMin: 11 * 60 }, // H=20, true=10:20, set=14:20
      { g: 1, l: 3, slowMin: 9 * 60, fastMin: 10 * 60 }, // H=15, true=09:45, set=18:45
      { g: 2, l: 3, slowMin: 10 * 60, fastMin: 11 * 60 }, // H=12, true=10:36, set=22:36 yesterday
      { g: 1, l: 2, slowMin: 13 * 60, fastMin: 14 * 60 }, // H=20, true=13:40, set=17:40 yesterday
      { g: 1, l: 1, slowMin: 10 * 60, fastMin: 10 * 60 + 36 }, // H=18, true=10:18, set=16:18 yesterday
    ];
    const ch = rng.pick(cases);
    const diff = ch.fastMin - ch.slowMin;
    const hoursElapsed = diff / (ch.g + ch.l);
    const trueNow = ch.fastMin - hoursElapsed * ch.g;
    const setTime = trueNow - hoursElapsed * 60;
    const correctStr = formatHourMin(setTime);
    const distractors = [
      formatHourMin(setTime - 60),
      formatHourMin(setTime + 40),
      formatHourMin(setTime + 120),
      formatHourMin(setTime + 240),
    ];
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: correctStr, labelAr: correctStr, labelEn: correctStr },
      distractors: distractors.map((st) => ({ canonicalValue: st, labelAr: st, labelEn: st })),
    });
    return {
      scenarioId: "parallel-2022-q15",
      promptAr: `توجد ساعتان في مكتب؛ الأولى تقدّم ${ch.g === 1 ? "دقيقةً واحدةً" : "دقيقتين"} كل ساعة، والثانية تؤخّر ${ch.l === 1 ? "دقيقةً واحدةً" : ch.l === 2 ? "دقيقتين" : `${ch.l} دقائق`} كل ساعة. بالأمس ضُبطتا معاً على الوقت الصحيح، واليوم تشير إحداهما إلى ${formatHourMin(ch.slowMin)} والأخرى إلى ${formatHourMin(ch.fastMin)}. في أي ساعة بالأمس ضُبطت الساعتان؟`,
      promptEn: `One clock gains ${ch.g} min/h and another loses ${ch.l} min/h. Both were set to the exact time yesterday. Today they read ${formatHourMin(ch.slowMin)} and ${formatHourMin(ch.fastMin)}. At what time yesterday were they set?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `ساعتان تشيران اليوم إلى ${formatHourMin(ch.slowMin)} و ${formatHourMin(ch.fastMin)}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "ساعتان متباعدتان في التوقيت",
          badgeEn: "Drifting Office Clocks",
          lines: [
            `+${ch.g} د/س  |  −${ch.l} د/س`,
            `اليوم: ${formatHourMin(ch.slowMin)} و ${formatHourMin(ch.fastMin)}`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, g: ch.g, l: ch.l, slowMin: ch.slowMin, fastMin: ch.fastMin },
      summaryAr: `يزداد الفرق بين الساعتين بمعدل ${ch.g + ch.l} دقائق كل ساعة، فمضى ${hoursElapsed} ساعةً. الوقت الحقيقي الآن ${formatHourMin(trueNow)}، وقبل ${hoursElapsed} ساعةً كان ${correctStr}.`,
      summaryEn: `The clocks diverge by ${ch.g + ch.l} min/h, so ${hoursElapsed} hours passed. True time now is ${formatHourMin(trueNow)}, meaning they were set at ${correctStr}.`,
      stepsAr: [
        `الفرق الحالي بين الساعتين = ${diff} دقيقةً، ويزداد بمقدار ${ch.g + ch.l} دقائق كل ساعة.`,
        `عدد الساعات المنقضية = ${diff} ÷ ${ch.g + ch.l} = ${hoursElapsed} ساعةً.`,
        `الوقت الصحيح الآن = ${formatHourMin(ch.fastMin)} − ${hoursElapsed * ch.g} دقيقة = ${formatHourMin(trueNow)}، ونرجع ${hoursElapsed} ساعةً لنصل إلى ${correctStr}.`,
      ],
      stepsEn: [
        `Elapsed hours = ${diff} / (${ch.g} + ${ch.l}) = ${hoursElapsed} h.`,
        `True time now = ${formatHourMin(trueNow)}.`,
        `${hoursElapsed} hours earlier was ${correctStr}.`,
      ],
      hintsAr: [
        `بكم دقيقةً يبتعد مؤشرا الساعتين عن بعضهما في كل ساعة؟ (${ch.g + ch.l} دقائق).`,
        `اقسم الفرق الكلي (${diff} دقيقةً) على ${ch.g + ch.l} لمعرفة عدد الساعات المنقضية.`,
        `أوجد الوقت الحقيقي الآن ثم ارجع بالزمن ${hoursElapsed} ساعةً للوراء.`,
      ],
      hintsEn: [
        `How fast do the two clocks separate per hour? (${ch.g + ch.l} min/h).`,
        `Divide ${diff} min by ${ch.g + ch.l} to get elapsed hours.`,
        `Find the current true time, then subtract ${hoursElapsed} hours.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return formatMinSec(((p.t1 as number) + (p.t2 as number)) / 2);
    }
    const g = p.g as number;
    const l = p.l as number;
    const slowMin = p.slowMin as number;
    const fastMin = p.fastMin as number;
    const h = (fastMin - slowMin) / (g + l);
    const trueNow = fastMin - h * g;
    return formatHourMin(trueNow - h * 60);
  },
});

// Source: Kangaroo KSA 2022 Cadet Q16
const KSA_L4_T4_11 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-11",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: [number, number, number][] = [
      // [K, count n, S1] -> S2 = K*n - S1
      [7, 8, 22], // S2=34 (exact 2022 Q16)
      [8, 9, 29], // S2=43
      [9, 7, 25], // S2=38
      [10, 6, 23], // S2=37
      [6, 11, 27], // S2=39
      [11, 8, 35], // S2=53
    ];
    const [K, n, S1] = rng.pick(cases);
    const S2 = K * n - S1;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: n,
        pedagogicalDistractors: [n - 1, n + 1, n + 2, n + 3, K],
        minAllowed: 3,
        maxAllowed: 18,
      });
      return {
        scenarioId: "authentic-2022-q16",
        promptAr: `كتب وليد عدداً من الأعداد الموجبة الأصغر من ${K} على ورقة، فكان مجموعها ${S1}. قامت رباب بشطب كل عدد كتبه وليد واستبدلت به ناتج طرحه من العدد ${K}، فكان مجموع الأعداد التي كتبتها رباب ${S2}. كم عدداً كتب وليد في البداية؟`,
        promptEn: `Waleed wrote several positive numbers smaller than ${K} whose sum was ${S1}. Rabab replaced each number x with ${K} − x, getting a sum of ${S2}. How many numbers did Waleed write?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مجموع أعداد وليد ${S1} ومجموع مكملاتها للعدد ${K} هو ${S2}`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الأزواج المتكاملة",
            badgeEn: "Complementary Pairs",
            lines: [`مجموع وليد = ${S1}`, `مجموع رباب (${K} − x) = ${S2}`],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, K, S1, S2 },
        summaryAr: `كل عدد مع بديله مجموعهما x + (${K} − x) = ${K}، إذن عدد الأعداد = (${S1} + ${S2}) ÷ ${K} = ${n}.`,
        summaryEn: `Each pair sums to x + (${K} − x) = ${K}, so count = (${S1} + ${S2}) / ${K} = ${n}.`,
        stepsAr: [
          `مجموع أعداد وليد ورباب معاً = ${S1} + ${S2} = ${S1 + S2}.`,
          `كل زوج من عدد وليد وبديل رباب مجموعه ${K}، إذن عدد الأعداد = ${S1 + S2} ÷ ${K} = ${n}.`,
        ],
        stepsEn: [
          `Combined sum = ${S1} + ${S2} = ${S1 + S2}.`,
          `Divide by ${K}: ${S1 + S2} / ${K} = ${n}.`,
        ],
        hintsAr: [
          `اجمع عدداً واحداً لوليد مع العدد الذي كتبته رباب مكانه.`,
          `المجموع لكل زوج هو دائماً ${K}.`,
          `اجمع ${S1} + ${S2} ثم اقسم على ${K}.`,
        ],
        hintsEn: [
          `Add one of Waleed's numbers to its replacement by Rabab.`,
          `Every pair sums to ${K}.`,
          `Divide (${S1} + ${S2}) by ${K}.`,
        ],
      };
    }

    // Parallel mode: Given n, S1, S2 -> find the secret number K
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: K,
      pedagogicalDistractors: [K - 1, K + 1, K + 2, n, K - 2],
      minAllowed: 4,
      maxAllowed: 18,
    });
    return {
      scenarioId: "parallel-find-bound",
      promptAr: `كتب وليد ${n} أعداد موجبة مجموعها ${S1}. استبدلت رباب بكل عدد x ناتج طرحه من عدد ثابت K (أي K − x)، فأصبح مجموع الأعداد الجديدة ${S2}. ما قيمة العدد الثابت K؟`,
      promptEn: `Waleed wrote ${n} positive numbers summing to ${S1}. Rabab replaced each number x with K − x for a fixed constant K, getting a new sum of ${S2}. What is the value of K?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `${n} أعداد مجموعها ${S1} ومجموع مكملاتها للثابت K هو ${S2}`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "إيجاد العدد الثابت K",
          badgeEn: "Find the Constant K",
          lines: [`عدد الأعداد = ${n}`, `${S1} + ${S2} = ${n} × K`],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, n, S1, S2 },
      summaryAr: `مجموع القائمتين معاً يساوي ${n} × K = ${S1 + S2}، إذن K = ${S1 + S2} ÷ ${n} = ${K}.`,
      summaryEn: `Combining both lists gives ${n} × K = ${S1 + S2}, so K = ${K}.`,
      stepsAr: [
        `نجمع المجموعين: ${S1} + ${S2} = ${S1 + S2}.`,
        `هذا يساوي ${n} × K، إذن K = ${S1 + S2} ÷ ${n} = ${K}.`,
      ],
      stepsEn: [
        `Sum both totals: ${S1} + ${S2} = ${S1 + S2}.`,
        `Divide by ${n}: K = ${K}.`,
      ],
      hintsAr: [
        `اجمع كل عدد مع مقابله لتحصل على K في كل زوج.`,
        `لدينا ${n} أزواج مجموعها الكلي ${S1} + ${S2}.`,
        `اقسم ${S1 + S2} على ${n}.`,
      ],
      hintsEn: [
        `Each pair x + (K − x) equals K.`,
        `The ${n} pairs sum to ${S1} + ${S2}.`,
        `Divide ${S1 + S2} by ${n}.`,
      ],
    };
  },
  solve(p) {
    const total = (p.S1 as number) + (p.S2 as number);
    return p.mode === "authentic"
      ? String(total / (p.K as number))
      : String(total / (p.n as number));
  },
});

// Source: Kangaroo KSA 2021 Cadet Q12
const KSA_L4_T4_12 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-12",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    const cases: { empty: number; unitWater: number; p: number; q: number; d: number }[] = [
      { empty: 500, unitWater: 60, p: 1, q: 4, d: 5 }, // 560, 740, full=800 (exact 2021 Q12!)
      { empty: 350, unitWater: 80, p: 1, q: 3, d: 4 }, // 430, 590, full=670
      { empty: 420, unitWater: 70, p: 1, q: 5, d: 6 }, // 490, 770, full=840
      { empty: 280, unitWater: 90, p: 2, q: 4, d: 5 }, // 460, 640, full=730
      { empty: 600, unitWater: 50, p: 1, q: 4, d: 5 }, // 650, 800, full=850
      { empty: 300, unitWater: 100, p: 1, q: 3, d: 4 }, // 400, 600, full=700
    ];
    const ch = rng.pick(cases);
    const w1 = ch.empty + ch.p * ch.unitWater;
    const w2 = ch.empty + ch.q * ch.unitWater;
    const full = ch.empty + ch.d * ch.unitWater;

    if (mode === "authentic") {
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ch.empty,
        pedagogicalDistractors: [
          ch.unitWater,
          ch.empty - ch.unitWater,
          ch.empty + ch.unitWater,
          w2 - w1,
          ch.empty - 2 * ch.unitWater,
        ],
        minAllowed: 40,
        maxAllowed: 700,
        formatAr: (v) => `${v} جم`,
        formatEn: (v) => `${v} g`,
      });
      return {
        scenarioId: "authentic-2021-q12",
        promptAr: `وزن إبريق ممتلئ إلى ${ch.p}/${ch.d} حجمه بالماء يساوي ${w1} جم، وعندما مُلئ إلى ${ch.q}/${ch.d} حجمه بالماء أصبح وزنه ${w2} جم. كم وزن الإبريق فارغاً بالجرام؟`,
        promptEn: `A jar filled to ${ch.p}/${ch.d} of its capacity with water weighs ${w1} g. When filled to ${ch.q}/${ch.d}, it weighs ${w2} g. What is the weight of the empty jar in grams?`,
        visual: {
          component: "FunctionTable",
          rendererVersion: "1.0.0",
          ariaLabelAr: `جدول وزن الإبريق عند الامتلاء ${ch.p} على ${ch.d} و ${ch.q} على ${ch.d}`,
          preserveLtrCoordinates: true,
          data: {
            captionAr: "وزن الإبريق والماء",
            captionEn: "Jar & Water Weights",
            headers: ["نسبة الامتلاء", `${ch.p}/${ch.d}`, `${ch.q}/${ch.d}`, "فارغ (0)"],
            rows: [["الوزن (جم)", `${w1}`, `${w2}`, "?"]],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, p: ch.p, q: ch.q, d: ch.d, w1, w2 },
        summaryAr: `وزن ${ch.q - ch.p}/${ch.d} من الماء = ${w2} − ${w1} = ${w2 - w1} جم، إذن وزن 1/${ch.d} من الماء = ${ch.unitWater} جم، ووزن الإبريق فارغاً = ${w1} − ${ch.p * ch.unitWater} = ${ch.empty} جم.`,
        summaryEn: `${ch.q - ch.p}/${ch.d} of water weighs ${w2 - w1} g, so 1/${ch.d} weighs ${ch.unitWater} g and the empty jar weighs ${ch.empty} g.`,
        stepsAr: [
          `فرق الوزنين يمثل وزن (${ch.q - ch.p}/${ch.d}) من الماء = ${w2} − ${w1} = ${w2 - w1} جم.`,
          `وزن 1/${ch.d} من الماء = ${w2 - w1} ÷ ${ch.q - ch.p} = ${ch.unitWater} جم.`,
          `وزن الإبريق فارغاً = ${w1} − ${ch.p} × ${ch.unitWater} = ${ch.empty} جم.`,
        ],
        stepsEn: [
          `Water difference (${ch.q - ch.p}/${ch.d}) = ${w2} − ${w1} = ${w2 - w1} g.`,
          `1/${ch.d} of water = ${ch.unitWater} g.`,
          `Empty jar = ${w1} − ${ch.p * ch.unitWater} = ${ch.empty} g.`,
        ],
        hintsAr: [
          `عند طرح الوزنين يختفي وزن الإبريق الفارغ ويبقى وزن الماء المضاف فقط.`,
          `اقسم (${w2} − ${w1}) على (${ch.q} − ${ch.p}) لإيجاد وزن 1/${ch.d} من الماء.`,
          `اطرح وزن الماء الموجود في الحالة الأولى من ${w1} جم.`,
        ],
        hintsEn: [
          `Subtracting the two weights cancels out the empty jar.`,
          `Divide ${w2 - w1} by ${ch.q - ch.p} for 1/${ch.d} of water.`,
          `Subtract ${ch.p} × ${ch.unitWater} from ${w1}.`,
        ],
      };
    }

    // Parallel mode: Find weight of the completely full jar
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: full,
      pedagogicalDistractors: [full - ch.unitWater, full + ch.unitWater, ch.empty, w2 + 2 * ch.unitWater, full - 20],
      minAllowed: 400,
      maxAllowed: 1100,
      formatAr: (v) => `${v} جم`,
      formatEn: (v) => `${v} g`,
    });
    return {
      scenarioId: "parallel-full-jar",
      promptAr: `وزن إبريق ممتلئ إلى ${ch.p}/${ch.d} حجمه بالماء هو ${w1} جم، وعند امتلائه إلى ${ch.q}/${ch.d} حجمه يصبح وزنه ${w2} جم. كم سيكون وزن الإبريق عندما يكون ممتلئاً بالكامل بالماء؟`,
      promptEn: `A jar ${ch.p}/${ch.d} full of water weighs ${w1} g, and ${ch.q}/${ch.d} full weighs ${w2} g. What is its weight when completely full?`,
      visual: {
        component: "FunctionTable",
        rendererVersion: "1.0.0",
        ariaLabelAr: `جدول وزن الإبريق لإيجاد وزنه ممتلئاً بالكامل`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: "وزن الإبريق ممتلئاً بالكامل",
          captionEn: "Full Jar Weight",
          headers: ["الامتلاء", `${ch.p}/${ch.d}`, `${ch.q}/${ch.d}`, "ممتلئ (1)"],
          rows: [["الوزن (جم)", `${w1}`, `${w2}`, "?"]],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, p: ch.p, q: ch.q, d: ch.d, w1, w2 },
      summaryAr: `وزن 1/${ch.d} من الماء = ${ch.unitWater} جم، وبإضافة (${ch.d - ch.q}/${ch.d}) من الماء إلى ${w2} جم نجد الوزن ممتلئاً = ${full} جم.`,
      summaryEn: `1/${ch.d} of water weighs ${ch.unitWater} g; adding ${ch.d - ch.q} more parts to ${w2} g gives ${full} g.`,
      stepsAr: [
        `وزن 1/${ch.d} من الماء = (${w2} − ${w1}) ÷ (${ch.q} − ${ch.p}) = ${ch.unitWater} جم.`,
        `لإكمال الإبريق نضيف ${ch.d - ch.q} أجزاء أخرى: ${w2} + ${ch.d - ch.q} × ${ch.unitWater} = ${full} جم.`,
      ],
      stepsEn: [
        `1/${ch.d} of water = ${ch.unitWater} g.`,
        `Full weight = ${w2} + ${ch.d - ch.q} × ${ch.unitWater} = ${full} g.`,
      ],
      hintsAr: [
        `أوجد وزن 1/${ch.d} من الماء من فرق الوزنين.`,
        `وزن الجزء الواحد = ${ch.unitWater} جم.`,
        `أضف ${ch.d - ch.q} × ${ch.unitWater} جم إلى ${w2} جم.`,
      ],
      hintsEn: [
        `Find the weight of 1/${ch.d} of water first.`,
        `Each part weighs ${ch.unitWater} g.`,
        `Add ${ch.d - ch.q} parts to ${w2} g.`,
      ],
    };
  },
  solve(p) {
    const unit = ((p.w2 as number) - (p.w1 as number)) / ((p.q as number) - (p.p as number));
    const empty = (p.w1 as number) - (p.p as number) * unit;
    return p.mode === "authentic" ? String(empty) : String(empty + (p.d as number) * unit);
  },
});

// Source: Kangaroo KSA 2021 Cadet Q14 & 2025 Cadet Q12
const KSA_L4_T4_13 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-13",
  axis: "MEA",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2021 Q14: n planks of length L cm overlapping equally -> total length T cm -> overlap x = (n*L - T)/(n-1)
      const cases: [number, number, number][] = [
        // [n, L, overlap x]
        [21, 30, 4], // total = 630 - 80 = 550 cm
        [16, 40, 5], // total = 640 - 75 = 565 cm
        [25, 32, 3], // total = 800 - 72 = 728 cm
        [19, 35, 6], // total = 665 - 108 = 557 cm
        [26, 28, 2], // total = 728 - 50 = 678 cm
        [13, 45, 5], // total = 585 - 60 = 525 cm
      ];
      const [n, L, x] = rng.pick(cases);
      const T = n * L - (n - 1) * x;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: x,
        pedagogicalDistractors: [x - 1, x + 1, x + 2, x + 3, Math.max(1, x - 2)],
        minAllowed: 1,
        maxAllowed: 12,
        formatAr: (v) => `${v} سم`,
        formatEn: (v) => `${v} cm`,
      });
      return {
        scenarioId: "authentic-2021-q14",
        promptAr: `يبني بلال سوراً حول حديقته باستخدام ${n} لوحاً خشبياً طول كل منها ${L} سم، بحيث يتساوى طول الجزء المتداخل بين أي لوحين متجاورين. إذا كان الطول الكلي للسور ${T} سم، فما طول الجزء المتداخل بين أي لوحين متجاورين؟`,
        promptEn: `Belal builds a fence using ${n} planks each ${L} cm long, with equal overlap between adjacent planks. If the total fence length is ${T} cm, what is the overlap between adjacent planks?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `${n} لوحاً طول كل منها ${L} سم والطول الكلي بعد التداخل ${T} سم`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "الألواح المتداخلة في السور",
            badgeEn: "Overlapping Fence Planks",
            lines: [
              `${n} لوحاً × ${L} سم = ${n * L} سم`,
              `الطول الفعلي = ${T} سم  (${n - 1} تداخلاً)`,
            ],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, n, L, T },
        summaryAr: `مجموع أطوال الألواح دون تداخل = ${n * L} سم، والفرق ${n * L - T} سم يتوزع على ${n - 1} تداخلات، إذن طول كل تداخل = ${x} سم.`,
        summaryEn: `Without overlap total is ${n * L} cm. The ${n * L - T} cm reduction splits across ${n - 1} overlaps, giving ${x} cm each.`,
        stepsAr: [
          `مجموع الأطوال بدون تداخل = ${n} × ${L} = ${n * L} سم.`,
          `مجموع أطوال الأجزاء المتداخلة = ${n * L} − ${T} = ${n * L - T} سم.`,
          `عدد التداخلات بين ${n} لوحاً هو ${n - 1}، إذن كل تداخل = ${n * L - T} ÷ ${n - 1} = ${x} سم.`,
        ],
        stepsEn: [
          `Total plank length = ${n} × ${L} = ${n * L} cm.`,
          `Total overlap = ${n * L} − ${T} = ${n * L - T} cm.`,
          `Divide by ${n - 1} overlaps: ${x} cm.`,
        ],
        hintsAr: [
          `احسب الطول الكلي للألواح لو وُضعت طرفاً لطرف دون تداخل.`,
          `انتبه: عدد التداخلات بين ${n} لوحاً هو ${n - 1} وليس ${n}!`,
          `اقسم (${n * L} − ${T}) على ${n - 1}.`,
        ],
        hintsEn: [
          `Find the end-to-end length without overlaps.`,
          `There are ${n - 1} overlaps among ${n} planks.`,
          `Divide ${n * L - T} by ${n - 1}.`,
        ],
      };
    }

    // Parallel mode (2025 Q12): h hurdles in R-m race, first at d1, gap g -> distance from last hurdle to finish
    const cases: [number, number, number, number][] = [
      // [R, h, d1, g] -> ans = R - d1 - (h-1)*g
      [60, 5, 12, 8], // 16 m (exact 2025 Q12!)
      [80, 6, 14, 10], // 16 m -> use [80, 6, 13, 10] => 17 m
      [100, 8, 15, 9], // 100 - 15 - 63 = 22 m
      [70, 5, 11, 12], // 70 - 11 - 48 = 11 m
      [90, 7, 12, 10], // 90 - 12 - 60 = 18 m
      [110, 10, 14, 9], // 110 - 14 - 81 = 15 m
    ];
    const [R, h, d1, g] = rng.pick(cases);
    const ans = R - d1 - (h - 1) * g;
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [ans - 2, ans - 4, ans - g, ans + 2, ans + 4],
      minAllowed: 4,
      maxAllowed: 40,
      formatAr: (v) => `${v} م`,
      formatEn: (v) => `${v} m`,
    });
    return {
      scenarioId: "parallel-2025-q12",
      promptAr: `توجد ${h} حواجز في سباق ${R} متراً للحواجز. يقع الحاجز الأول بعد ${d1} متراً من خط البداية، والمسافة بين أي حاجزين متتاليين هي ${g} أمتار. ما بُعد الحاجز الأخير عن خط النهاية؟`,
      promptEn: `There are ${h} hurdles in a ${R} m race. The first hurdle is ${d1} m from the start, and consecutive hurdles are ${g} m apart. How far is the last hurdle from the finish?`,
      visual: {
        component: "MathCard",
        rendererVersion: "1.0.0",
        ariaLabelAr: `سباق ${R} متر به ${h} حواجز الأول بعد ${d1} متر والفاصل ${g} متر`,
        preserveLtrCoordinates: true,
        data: {
          badgeAr: "سباق الحواجز",
          badgeEn: "Hurdles Race Distances",
          lines: [
            `طول السباق = ${R} م  |  عدد الحواجز = ${h}`,
            `الأول = ${d1} م  |  الفاصل = ${g} م  |  الأخير = ?`,
          ],
        },
      },
      options,
      correctOptionId,
      parameters: { mode, R, h, d1, g },
      summaryAr: `بين ${h} حواجز توجد ${h - 1} مسافات فاصلة طولها ${(h - 1) * g} م، إذن موقع الحاجز الأخير = ${d1 + (h - 1) * g} م، وبُعده عن النهاية = ${R} − ${d1 + (h - 1) * g} = ${ans} م.`,
      summaryEn: `There are ${h - 1} gaps totaling ${(h - 1) * g} m, so the last hurdle is at ${d1 + (h - 1) * g} m, leaving ${ans} m to the finish.`,
      stepsAr: [
        `عدد المسافات بين الحواجز الـ ${h} هو ${h - 1} مسافات.`,
        `موقع الحاجز الأخير = ${d1} + (${h - 1} × ${g}) = ${d1 + (h - 1) * g} متراً.`,
        `المسافة المتبقية حتى النهاية = ${R} − ${d1 + (h - 1) * g} = ${ans} متراً.`,
      ],
      stepsEn: [
        `Number of gaps = ${h} − 1 = ${h - 1}.`,
        `Last hurdle position = ${d1} + ${(h - 1) * g} = ${d1 + (h - 1) * g} m.`,
        `Distance to finish = ${R} − ${d1 + (h - 1) * g} = ${ans} m.`,
      ],
      hintsAr: [
        `كم مسافةً فاصلةً توجد بين ${h} حواجز؟ (${h - 1} مسافات).`,
        `احسب بُعد الحاجز الأخير عن خط البداية.`,
        `اطرح الناتج من طول السباق الكلي (${R} م).`,
      ],
      hintsEn: [
        `Count the gaps between ${h} hurdles (${h - 1}).`,
        `Find the position of the last hurdle from the start.`,
        `Subtract from ${R} m.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const n = p.n as number;
      const L = p.L as number;
      const T = p.T as number;
      return String((n * L - T) / (n - 1));
    }
    return String((p.R as number) - (p.d1 as number) - ((p.h as number) - 1) * (p.g as number));
  },
});

// Source: Kangaroo KSA 2020 Cadet Q14 & 2022 Cadet Q18
const KSA_L4_T4_14 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-14",
  axis: "LOG",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q14: Every student swims or rides (or both): a/d swim, b/d ride, both do both -> total = both * d / (a+b-d)
      const cases: [number, number, number, number][] = [
        // [a, b, d, both]
        [3, 3, 5, 5], // 25 (exact 2020 Q14!)
        [4, 5, 7, 6], // 21
        [5, 5, 8, 8], // 32
        [3, 4, 5, 12], // 30
        [5, 4, 6, 14], // 28
        [4, 4, 5, 12], // 20
      ];
      const [a, b, d, both] = rng.pick(cases);
      const ans = (both * d) / (a + b - d);
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [ans - 5, ans + 5, ans - 10, ans + 10, both * d],
        minAllowed: 10,
        maxAllowed: 60,
      });
      return {
        scenarioId: "authentic-2020-q14",
        promptAr: `في أحد الفصول يجيد كل طالب إما السباحة أو ركوب الخيل أو كليهما معاً. يجيد ${a}/${d} من طلاب الفصل السباحة، ويجيد ${b}/${d} من طلاب الفصل ركوب الخيل. إذا كان ${both} طلاب يجيدون السباحة وركوب الخيل معاً، فكم عدد طلاب الفصل؟`,
        promptEn: `Every student in a class swims, rides horses, or both. ${a}/${d} of the class swim and ${b}/${d} ride horses. If ${both} students do both, how many students are in the class?`,
        visual: {
          component: "VennTwo",
          rendererVersion: "1.0.0",
          ariaLabelAr: `مخطط فن للسباحة ${a} على ${d} وركوب الخيل ${b} على ${d} والتقاطع ${both}`,
          preserveLtrCoordinates: true,
          data: {
            leftLabelAr: `السباحة (${a}/${d})`,
            leftLabelEn: `Swim (${a}/${d})`,
            rightLabelAr: `الخيل (${b}/${d})`,
            rightLabelEn: `Ride (${b}/${d})`,
            leftVal: `${d - b}/${d}`,
            midVal: `${both}`,
            rightVal: `${d - a}/${d}`,
          },
        },
        options,
        correctOptionId,
        parameters: { mode, a, b, d, both },
        summaryAr: `مجموع الكسرين = ${a + b}/${d} بزيادة قدرها ${a + b - d}/${d} عن الواحد الصحيح، وهي تمثل المشتركين (${both} طلاب)، إذن عدد طلاب الفصل = ${both} × ${d} ÷ ${a + b - d} = ${ans}.`,
        summaryEn: `${a}/${d} + ${b}/${d} − 1 = ${a + b - d}/${d} represents the ${both} students in both, so total = ${both} × ${d} / ${a + b - d} = ${ans}.`,
        stepsAr: [
          `نجمع النسبتين: ${a}/${d} + ${b}/${d} = ${a + b}/${d}.`,
          `الكسر الزائد عن 1 هو ${a + b - d}/${d} وهو يمثل الطلاب المشتركين (${both}).`,
          `إجمالي طلاب الفصل = ${both} × ${d} ÷ ${a + b - d} = ${ans} طالباً.`,
        ],
        stepsEn: [
          `Overlap fraction = (${a} + ${b} − ${d})/${d} = ${a + b - d}/${d}.`,
          `Total students = ${both} × ${d} / ${a + b - d} = ${ans}.`,
        ],
        hintsAr: [
          `اجمع الكسرين ${a}/${d} و ${b}/${d}.`,
          `الزيادة فوق العدد 1 تمثل كسر الطلاب الذين يجيدون الرياضتين معاً.`,
          `إذا كان ${a + b - d}/${d} من الفصل يساوي ${both}، فكم يساوي الفصل كاملاً؟`,
        ],
        hintsEn: [
          `Add the two fractions ${a}/${d} and ${b}/${d}.`,
          `The excess over 1 equals the overlap fraction.`,
          `Scale ${both} up by ${d}/${a + b - d}.`,
        ],
      };
    }

    // Parallel mode (2022 Q18): Circle & triangle union -> overlap m%, tri-only t% -> % of circle outside tri
    const cases: [number, number][] = [
      [45, 40], // cOnly=15, 15/60 = 25% (exact 2022 Q18!)
      [40, 50], // cOnly=10, 10/50 = 20%
      [30, 50], // cOnly=20, 20/50 = 40%
      [48, 40], // cOnly=12, 12/60 = 20%
      [35, 50], // cOnly=15, 15/50 = 30%
      [36, 40], // cOnly=24, 24/60 = 40%
      [25, 50], // cOnly=25, 25/50 = 50%
    ];
    const [m, t] = rng.pick(cases);
    const cOnly = 100 - m - t;
    const ans = (100 * cOnly) / (cOnly + m);
    const { options, correctOptionId } = buildFiveNumericOptions({
      rng,
      correct: ans,
      pedagogicalDistractors: [cOnly, ans - 5, ans + 5, ans + 10, 100 - ans],
      minAllowed: 10,
      maxAllowed: 75,
      formatAr: (v) => `${v}%`,
      formatEn: (v) => `${v}%`,
    });
    return {
      scenarioId: "parallel-2022-q18",
      promptAr: `تتقاطع دائرة مع مثلث، فتمثل مساحة المنطقة المشتركة بينهما ${m}% من المساحة الكلية للاتحاد، وتمثل مساحة جزء المثلث الواقع خارج الدائرة ${t}% من المساحة الكلية. ما النسبة المئوية لمساحة جزء الدائرة الواقع خارج المثلث من مساحة الدائرة كاملةً؟`,
      promptEn: `A circle and a triangle overlap. Their intersection is ${m}% of their union, and the part of the triangle outside the circle is ${t}% of their union. What percentage of the circle's area lies outside the triangle?`,
      visual: {
        component: "VennTwo",
        rendererVersion: "1.0.0",
        ariaLabelAr: `تقاطع مثلث ودائرة: المثلث فقط ${t} بالمئة والتقاطع ${m} بالمئة`,
        preserveLtrCoordinates: true,
        data: {
          leftLabelAr: "المثلث",
          leftLabelEn: "Triangle",
          rightLabelAr: "الدائرة",
          rightLabelEn: "Circle",
          leftVal: `${t}%`,
          midVal: `${m}%`,
          rightVal: `?`,
        },
      },
      options,
      correctOptionId,
      parameters: { mode, m, t },
      summaryAr: `جزء الدائرة خارج المثلث يمثل 100% − (${m}% + ${t}%) = ${cOnly}% من الاتحاد، ومساحة الدائرة كاملة = ${cOnly + m}%، إذن النسبة المطلوبة = ${cOnly}/${cOnly + m} = ${ans}%.`,
      summaryEn: `Circle outside triangle is ${cOnly}% of the union, and full circle is ${cOnly + m}%, so the ratio is ${cOnly}/${cOnly + m} = ${ans}%.`,
      stepsAr: [
        `افترض المساحة الكلية للشكل = 100 وحدة مربعة.`,
        `جزء الدائرة خارج المثلث = 100 − (${m} + ${t}) = ${cOnly}.`,
        `مساحة الدائرة كاملة = ${cOnly} + ${m} = ${cOnly + m}، والنسبة المطلوبة = (${cOnly} ÷ ${cOnly + m}) × 100% = ${ans}%.`,
      ],
      stepsEn: [
        `Assume total union area = 100.`,
        `Circle outside triangle = 100 − ${m} − ${t} = ${cOnly}.`,
        `Circle area = ${cOnly + m}, so percentage = ${cOnly}/${cOnly + m} = ${ans}%.`,
      ],
      hintsAr: [
        `افترض أن مساحة الشكل الكلي تساوي 100.`,
        `احسب مساحة جزء الدائرة خارج المثلث بطرح (${m} + ${t}) من 100.`,
        `اقسم هذا الجزء (${cOnly}) على مساحة الدائرة الكلية (${cOnly + m}).`,
      ],
      hintsEn: [
        `Set the total union area to 100.`,
        `Find the circle-only region: 100 − ${m} − ${t} = ${cOnly}.`,
        `Divide ${cOnly} by the circle's total area (${cOnly + m}).`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      return String(((p.both as number) * (p.d as number)) / ((p.a as number) + (p.b as number) - (p.d as number)));
    }
    const m = p.m as number;
    const t = p.t as number;
    const cOnly = 100 - m - t;
    return String((100 * cOnly) / (cOnly + m));
  },
});

// Source: Kangaroo KSA 2020 Cadet Q18 & 2025 Cadet Q19
const KSA_L4_T4_15 = makeKangarooTemplate({
  templateId: "KSA-L4-T4-15",
  axis: "NUM",
  points: 4,
  build(rng) {
    const mode = rng.bool() ? "authentic" : "parallel";
    if (mode === "authentic") {
      // 2020 Q18: Salary is p% of manager's salary -> % increase needed = 100*(100-p)/p
      const percents = [20, 25, 40, 50, 10, 80];
      const pVal = rng.pick(percents);
      const ans = (100 * (100 - pVal)) / pVal;
      const { options, correctOptionId } = buildFiveNumericOptions({
        rng,
        correct: ans,
        pedagogicalDistractors: [100 - pVal, 100 + pVal, ans + 100, Math.max(10, ans - 50), ans / 2],
        minAllowed: 15,
        maxAllowed: 1000,
        formatAr: (v) => `${v}%`,
        formatEn: (v) => `${v}%`,
      });
      return {
        scenarioId: "authentic-2020-q18",
        promptAr: `راتب وليد بالدنانير يمثّل ${pVal}% من راتب مديره. بأي نسبة مئوية يجب أن يزيد راتب وليد ليصبح مساوياً لراتب مديره؟`,
        promptEn: `Waleed's salary is ${pVal}% of his manager's salary. By what percentage must Waleed's salary increase to equal his manager's salary?`,
        visual: {
          component: "MathCard",
          rendererVersion: "1.0.0",
          ariaLabelAr: `راتب وليد يمثل ${pVal} بالمئة من راتب مديره`,
          preserveLtrCoordinates: true,
          data: {
            badgeAr: "نسبة الزيادة العكسية",
            badgeEn: "Reverse Percentage Increase",
            lines: [`راتب وليد = ${pVal}% من راتب المدير`, "نسبة الزيادة المطلوبة = ?%"],
          },
        },
        options,
        correctOptionId,
        parameters: { mode, pVal },
        summaryAr: `إذا كان راتب المدير ${arCount(100, AR_NOUNS.dinar)} فراتب وليد ${pVal}، ويحتاج زيادة ${100 - pVal}، أي (${100 - pVal} ÷ ${pVal}) × 100% = ${ans}%.`,
        summaryEn: `If manager = 100 and Waleed = ${pVal}, he needs +${100 - pVal}, which is (${100 - pVal}/${pVal}) × 100% = ${ans}%.`,
        stepsAr: [
          `افترض راتب المدير 100، فيكون راتب وليد ${pVal}.`,
          `مقدار الزيادة المطلوبة = 100 − ${pVal} = ${100 - pVal}.`,
          `نسبة الزيادة إلى راتب وليد = (${100 - pVal} ÷ ${pVal}) × 100% = ${ans}%.`,
        ],
        stepsEn: [
          `Assume manager's salary = 100, so Waleed's = ${pVal}.`,
          `Increase needed = 100 − ${pVal} = ${100 - pVal}.`,
          `Percentage increase = (${100 - pVal} / ${pVal}) × 100% = ${ans}%.`,
        ],
        hintsAr: [
          `احذر! الإجابة ليست (100% − ${pVal}%) لأن الزيادة تُحسب من راتب وليد لا من راتب المدير.`,
          `افترض راتب المدير 100 دينار وراتب وليد ${pVal} ديناراً.`,
          `اقسم الفرق (${100 - pVal}) على ${pVal} ثم اضرب في 100%.`,
        ],
        hintsEn: [
          `The increase is measured relative to Waleed's salary, not his manager's.`,
          `Take manager = 100 and Waleed = ${pVal}.`,
          `Divide ${100 - pVal} by ${pVal} and convert to percent.`,
        ],
      };
    }

    // Parallel mode (2025 Q19): Two bowls X and Y; move 1 ball from X to Y to raise BOTH averages!
    const bowlCases: { X: number[]; Y: number[]; ans: number }[] = [
      { X: [1, 2, 6, 7, 10, 11, 12], Y: [3, 4, 5, 8, 9], ans: 6 }, // avgX=7, avgY=5.8 -> 6 (exact 2025 Q19!)
      { X: [2, 4, 7, 10, 12, 13], Y: [1, 3, 5, 6, 9, 12], ans: 7 }, // avgX=8, avgY=6 -> 7
      { X: [1, 3, 8, 11, 13, 18], Y: [2, 4, 5, 7, 12], ans: 8 }, // avgX=9, avgY=6 -> 8
      { X: [2, 3, 9, 11, 15, 20], Y: [1, 4, 6, 8, 16], ans: 9 }, // avgX=10, avgY=7 -> 9
      { X: [1, 2, 5, 9, 10, 15], Y: [2, 3, 4, 7], ans: 5 }, // avgX=7, avgY=4 -> 5
      { X: [3, 4, 10, 12, 15, 22], Y: [1, 5, 7, 9, 18], ans: 10 }, // avgX=11, avgY=8 -> 10
    ];
    const bc = rng.pick(bowlCases);
    const avgX = bc.X.reduce((s, v) => s + v, 0) / bc.X.length;
    const avgY = bc.Y.reduce((s, v) => s + v, 0) / bc.Y.length;
    const otherBalls = bc.X.filter((v) => v !== bc.ans);
    const distractors = otherBalls.slice(-4);
    const { options, correctOptionId } = buildFiveChoiceOptions({
      rng,
      correct: { canonicalValue: String(bc.ans), labelAr: String(bc.ans), labelEn: String(bc.ans) },
      distractors: distractors.map((v) => ({
        canonicalValue: String(v),
        labelAr: String(v),
        labelEn: String(v),
      })),
    });
    return {
      scenarioId: "parallel-2025-q19",
      promptAr: `لدى هيفاء وعاءان من الكرات المرقمة؛ يحتوي الوعاء X على الكرات {${bc.X.join(" ، ")}} ويحتوي الوعاء Y على الكرات {${bc.Y.join(" ، ")}}. أي كرة يجب أن تنقلها هيفاء من الوعاء X إلى الوعاء Y ليزداد متوسط الأعداد في كل من الوعاءين؟`,
      promptEn: `Haifa has two bowls of numbered balls: Bowl X has {${bc.X.join(", ")}} and Bowl Y has {${bc.Y.join(", ")}}. Which ball should she move from X to Y to increase the average in BOTH bowls?`,
      visual: {
        component: "NumberTiles",
        rendererVersion: "1.0.0",
        ariaLabelAr: `الوعاء X يحتوي ${bc.X.join(" و ")} والوعاء Y يحتوي ${bc.Y.join(" و ")}`,
        preserveLtrCoordinates: true,
        data: {
          captionAr: `الوعاء X ← نقل كرة واحدة إلى Y`,
          captionEn: `Bowl X → move 1 ball to Bowl Y`,
          tiles: bc.X.map((v) => ({ text: String(v), tone: "purple" as const })),
        },
      },
      options,
      correctOptionId,
      parameters: { mode, X: bc.X, Y: bc.Y },
      summaryAr: `متوسط X هو ${avgX} ومتوسط Y هو ${avgY}. لزيادة كلا المتوسطين يجب أن تكون الكرة المنقولة أصغر من ${avgX} وأكبر من ${avgY}، والكرة الوحيدة في X التي تحقق ذلك هي ${bc.ans}.`,
      summaryEn: `avg(X) = ${avgX} and avg(Y) = ${avgY}. Moving ball x raises both averages iff ${avgY} < x < ${avgX}, uniquely x = ${bc.ans}.`,
      stepsAr: [
        `نحسب متوسط الوعاء X = ${avgX}، ومتوسط الوعاء Y = ${avgY}.`,
        `حذف كرة من X يرفع متوسطه إذا كانت أصغر من ${avgX}، وإضافتها إلى Y يرفع متوسطه إذا كانت أكبر من ${avgY}.`,
        `الكرة الوحيدة في X المحصورة بين ${avgY} و ${avgX} هي ${bc.ans}.`,
      ],
      stepsEn: [
        `Compute avg(X) = ${avgX} and avg(Y) = ${avgY}.`,
        `We need ${avgY} < x < ${avgX} with x in X.`,
        `The unique matching ball is ${bc.ans}.`,
      ],
      hintsAr: [
        `احسب المتوسط الحسابي لكل وعاء على حدة.`,
        `متى يزداد متوسط مجموعة عند حذف عنصر منها؟ عندما يكون أصغر من المتوسط.`,
        `ابحث في الوعاء X عن العدد المحصور تماماً بين ${avgY} و ${avgX}.`,
      ],
      hintsEn: [
        `Compute the average of Bowl X and Bowl Y.`,
        `Removing a ball raises X's average if the ball is below avg(X).`,
        `Find the unique ball in X strictly between ${avgY} and ${avgX}.`,
      ],
    };
  },
  solve(p) {
    if (p.mode === "authentic") {
      const pVal = p.pVal as number;
      return String((100 * (100 - pVal)) / pVal);
    }
    const X = p.X as number[];
    const Y = p.Y as number[];
    const avgX = X.reduce((s, v) => s + v, 0) / X.length;
    const avgY = Y.reduce((s, v) => s + v, 0) / Y.length;
    const match = X.find((v) => v > avgY && v < avgX);
    return String(match ?? 0);
  },
});

export const KSA_L4_TIER4: TemplateGeneratorModule[] = [
  KSA_L4_T4_01,
  KSA_L4_T4_02,
  KSA_L4_T4_03,
  KSA_L4_T4_04,
  KSA_L4_T4_05,
  KSA_L4_T4_06,
  KSA_L4_T4_07,
  KSA_L4_T4_08,
  KSA_L4_T4_09,
  KSA_L4_T4_10,
  KSA_L4_T4_11,
  KSA_L4_T4_12,
  KSA_L4_T4_13,
  KSA_L4_T4_14,
  KSA_L4_T4_15,
];
