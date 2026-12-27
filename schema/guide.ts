import { z } from 'zod';
import { text, id, day, proofList, sourced, advice, optionalProof, lettersMatch, guideSignOff, stamp, unique, AI_ANSWERS } from './shared.ts';
const listed = (o: any) => z.strictObject({ ...o, proof: proofList });
const step = z.strictObject({ title: text, items: z.array(text).min(1) });
const score = z.strictObject({ score: z.int().min(1, 'has to be 1 to 5').max(5, 'has to be 1 to 5'), sentence: text, reason: text });
const factor = listed({ title: text, text });
export const guide = z.strictObject({
  status: z.enum(['draft', 'ready-for-review', 'published']),
  lastChecked: day,
  signOff: guideSignOff.optional(),
  typoFix: stamp.optional(),
  reviewerNotes: z.array(z.strictObject({ about: text, note: text })).optional(),
  tagline: listed({ text }),
  whatItsLike: z.strictObject({
    overview: sourced,
    video: z
      .strictObject({ link: z.url({ protocol: /^https$/ }), title: text, madeBy: text, captionsChecked: z.literal(true, 'has to be true') })
      .optional(),
    firstYearCourses: listed({ courses: z.array(text).min(1) }),
    inCollege: listed({ tags: z.array(text).min(1) }),
    atWork: listed({ tags: z.array(text).min(1) }),
    sliders: z
      .array(z.strictObject({ pair: id, step: z.int().min(1, 'has to be 1 to 5').max(5, 'has to be 1 to 5'), note: text, reason: text }))
      .length(5, 'needs exactly five')
      .superRefine(unique((s) => s.pair, 'pair')),
    dayInTheLife: z.strictObject({
      title: text,
      stops: z
        .array(
          z.strictObject({
            time: z.string().regex(/^(1[0-2]|[1-9])(:[0-5]\d)? (am|pm)$/, 'has to look like 9:30 am'),
            activity: text,
            detail: text,
          }),
        )
        .min(1),
    }),
  }),
  whoItFits: z.strictObject({
    interestScores: z.strictObject({ R: score, I: score, A: score, S: score, E: score, C: score }),
    loveIt: z.array(text.refine((v) => /^You\b/.test(v), 'has to start with “You”')).min(1),
    thinkTwice: z.array(text).min(1),
  }),
  careers: z.strictObject({
    jobs: z
      .array(z.strictObject({ job: id, line: advice.optional() }))
      .min(2, 'needs two to five')
      .max(5, 'needs two to five')
      .superRefine(unique((j) => j.job, 'job')),
    whatAiChanges: z
      .strictObject({
        writtenFor: z.enum(AI_ANSWERS),
        text,
        proof: z.record(z.string(), z.any()).refine((r) => Object.keys(r).length > 0, 'is empty'),
      })
      .superRefine(lettersMatch)
      .optional(),
    beforeFirstJob: z
      .array(z.strictObject({ when: text, title: text, text, proof: optionalProof }).superRefine(lettersMatch))
      .length(3, 'needs exactly three'),
  }),
  getReady: z.strictObject({
    howYouGetIn: sourced,
    whereToCheck: text,
    whatToDo: z.strictObject({ highSchool: advice, communityCollege: advice }),
    collegesLookFor: z.strictObject({ everyone: z.array(factor).min(1), transfer: z.array(factor).min(1).optional() }),
    pathway: z.strictObject({
      highSchool: z.strictObject({ grades9And10: step, grade11: step, grade12: step, firstYearOfCollege: step }),
      communityCollege: z.strictObject({ atCommunityCollege: step, beforeTransfer: step, afterTransfer: step }),
    }),
    tips: z
      .array(
        z.strictObject({
          question: text,
          answer: text,
          for: z.enum(['high-school', 'community-college', 'both']),
          proof: proofList.optional(),
        }),
      )
      .min(1),
  }),
  relatedMajors: z
    .array(z.strictObject({ major: id, reason: text }))
    .min(1)
    .superRefine(unique((r) => r.major, 'major'))
    .optional(),
  askQuestions: z.array(text).length(3).optional(),
});
// What Astro checks. An unfinished guide has to get past it, or one draft would stop the whole site.
export const guideFile = z.union([guide, z.looseObject({ status: z.enum(['draft', 'ready-for-review']) })]);
