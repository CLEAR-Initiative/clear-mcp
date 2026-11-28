import { z } from "zod";
import { fail, ok } from "../errors.js";
import { graphql } from "../gql/index.js";
import { leaseTokenInput, taskItem, toTaskItem, WRITE_ANNOTATIONS } from "./tasks-shared.js";
import { compact } from "./shared.js";
import { defineTool } from "./types.js";

export const COMPLETE_TASK_DOCUMENT = graphql(/* GraphQL */ `
  mutation ClearCompleteTask(
    $id: String!
    $leaseToken: String!
    $result: JSON!
    $usage: TaskUsageInput
    $cases: [CaseProposalInput!]
    $methodVersion: String
  ) {
    completeTask(
      id: $id
      leaseToken: $leaseToken
      result: $result
      usage: $usage
      cases: $cases
      methodVersion: $methodVersion
    ) {
      id
      kind
      subjectType
      subjectId
      payload
      status
      leaseToken
      leaseExpiresAt
      attempts
      maxAttempts
      cancelRequestedAt
      outcome
      lastError
      completedAt
    }
  }
`);

/**
 * The completion of a `place_name.locate.web` Task. A document of its own:
 * GraphQL rejects a document that declares a variable of an unknown type,
 * also when the variable is never sent. With `$place` in the document above,
 * every completion would fail against a clear-api that does not have
 * `PlaceProposalInput` yet. This one is sent only with a `place`.
 */
export const COMPLETE_PLACE_TASK_DOCUMENT = graphql(/* GraphQL */ `
  mutation ClearCompletePlaceTask(
    $id: String!
    $leaseToken: String!
    $result: JSON!
    $usage: TaskUsageInput
    $place: PlaceProposalInput!
    $methodVersion: String!
  ) {
    completeTask(
      id: $id
      leaseToken: $leaseToken
      result: $result
      usage: $usage
      place: $place
      methodVersion: $methodVersion
    ) {
      id
      kind
      subjectType
      subjectId
      payload
      status
      leaseToken
      leaseExpiresAt
      attempts
      maxAttempts
      cancelRequestedAt
      outcome
      lastError
      completedAt
    }
  }
`);

/** A full RFC 3339 date-time, the only form clear-api's DateTime scalar (passed to
 *  Prisma unparsed) accepts; anything else — a date-only "2020-01-01", "March 2020",
 *  an impossible "2020-02-30" — must fail here as BAD_USER_INPUT rather than deep
 *  inside clear-api's transaction. `Date.parse` is too lenient for this. */
const isoDate = z.iso.datetime({ offset: true });

/** The Domain Ontology's seven metric types — clear-api's `METRIC_TYPES`. A figure names exactly one. */
export const CASE_METRICS = [
  "people_affected",
  "people_displaced_new",
  "people_displaced_cumulative",
  "people_in_need",
  "people_targeted",
  "people_reached",
  "households_affected",
] as const;

/** clear-api's per-completion and per-field limits (`src/utils/case-proposals.ts`), checked here
 *  so a runaway proposal fails before the network rather than as a BAD_USER_INPUT round trip. */
export const CASE_LIMITS = { cases: 50, figures: 20, url: 2048, quote: 4000, label: 500, hazard: 20 } as const;

const isHttpUrl = (value: string): boolean => {
  // `new URL` repairs "https:example.test/x" into a valid URL, but the string
  // is sent as written: require the authority in the string itself.
  if (!/^https?:\/\//i.test(value)) return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
};

const figureNumber = z.number().nonnegative();

/** One figure a case's source states — clear-api's `CaseFigureInput`. */
export const caseFigureInput = z
  .object({
    metric: z.enum(CASE_METRICS).describe("Which of the seven metric types the source's figure is. Never convert one into another."),
    value: figureNumber.describe("The figure as a number (2.3 million → 2300000). For a bare range, its midpoint."),
    lowerBound: figureNumber.optional().describe("Only when the source gives one (\"at least\", \"between … and\")."),
    upperBound: figureNumber.optional().describe("Only when the source gives one (\"up to\", \"between … and\")."),
    unit: z.string().optional().describe("e.g. `people`, `households`, `families` — as the source counts."),
    populationGroup: z.string().optional().describe("Only when the source names one, e.g. `children`, `IDPs`, `refugees`."),
  })
  .refine((f) => f.lowerBound === undefined || f.lowerBound <= f.value, { message: "lowerBound must not exceed value" })
  .refine((f) => f.upperBound === undefined || f.upperBound >= f.value, { message: "upperBound must not be below value" });

/** One historical case a web Worker proposes — clear-api's `CaseProposalInput` (V4). */
export const caseProposalInput = z.object({
  sourceUrl: z
    .string()
    .trim()
    .min(1)
    .max(CASE_LIMITS.url)
    .refine(isHttpUrl, { message: "must be an absolute http(s) URL" })
    .describe("The page you opened and quote from. One case per URL per Event; a URL clear_rejected_case_urls returned is never proposed."),
  quote: z
    .string()
    .trim()
    .min(1)
    .max(CASE_LIMITS.quote)
    .describe("The source's own words, verbatim — never a paraphrase or a search snippet. Contains every figure you give."),
  occurredAt: isoDate.describe(
    "When the incident happened (not when it was reported), as an ISO-8601 date-time, e.g. `2021-08-10T00:00:00Z`. " +
      "Within the Task's horizon and not in the future.",
  ),
  locationLabel: z.string().trim().min(1).max(CASE_LIMITS.label).describe("The place as the source names it, e.g. `Ag Geneina, West Darfur`."),
  locationId: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("A CLEAR location in the Event's country for that place (clear_find_location), only when you resolved it."),
  hazardType: z.string().trim().min(1).max(CASE_LIMITS.hazard).describe("One of the Event's `types`, spelled exactly as clear_get_event returns it."),
  geographicScope: z.enum(["district", "country"]).describe("`district` if it struck the Event's district, else `country`."),
  figures: z
    .array(caseFigureInput)
    .max(CASE_LIMITS.figures)
    .optional()
    .describe("The outcome figures the source states, each on one metric type. Omit when it states none."),
  matchedEventId: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe(
      "The CLEAR Event this case describes, when clear_list_events found one (same hazard, same country, " +
        "within about ±3 days, same or parent place). Never the Event being enriched.",
    ),
});

/** clear-api's outcomes and confidence levels of a place proposal (`src/services/place-research.ts`). */
export const PLACE_OUTCOMES = ["found", "not_found", "not_a_place"] as const;
export const PLACE_CONFIDENCES = ["high", "medium", "low"] as const;

/** clear-api's limits on a place proposal, checked here so a malformed one fails before the network. */
export const PLACE_LIMITS = { sources: 20, url: 2048, quote: 4000, reason: 2000, name: 500 } as const;

/** One source of a place proposal: clear-api's `PlaceProposalSourceInput`. */
export const placeSourceInput = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(PLACE_LIMITS.url)
    .refine(isHttpUrl, { message: "must be an absolute http(s) URL" })
    .describe("The page you opened and quote from."),
  quote: z
    .string()
    .trim()
    .min(1)
    .max(PLACE_LIMITS.quote)
    .describe("The source's own words, verbatim: never a paraphrase or a search snippet."),
});

/**
 * The place proposal of a `place_name.locate.web` Task: clear-api's
 * `PlaceProposalInput`. `found` has a point, the name found, a confidence
 * and one or more sources. `not_found` and `not_a_place` have the reason
 * only (sources are optional). What needs the database, the country check
 * on the point, is clear-api's.
 */
export const placeProposalInput = z
  .object({
    outcome: z
      .enum(PLACE_OUTCOMES)
      .describe("`found`: you can place it. `not_found`: the sources do not place it, or do not agree. `not_a_place`: the words name no place."),
    latitude: z.number().min(-90).max(90).optional().describe("With `found` only. Decimal degrees, from a source or from a mapped place a source names."),
    longitude: z.number().min(-180).max(180).optional().describe("With `found` only. Decimal degrees."),
    nameFound: z.string().trim().min(1).max(PLACE_LIMITS.name).optional().describe("With `found` only: the place's name as the sources give it."),
    confidence: z.enum(PLACE_CONFIDENCES).optional().describe("With `found` only. `high` needs two sources (two URLs) that agree."),
    reason: z.string().trim().min(1).max(PLACE_LIMITS.reason).describe("Why this result, in one or two sentences a decider can check."),
    sources: z
      .array(placeSourceInput)
      .max(PLACE_LIMITS.sources)
      .optional()
      .describe("Required with `found`: one or more. Optional otherwise: what you read."),
  })
  .superRefine((place, ctx) => {
    const pointFields = ["latitude", "longitude", "nameFound", "confidence"] as const;
    if (place.outcome === "found") {
      for (const field of pointFields) {
        if (place[field] === undefined) ctx.addIssue({ code: "custom", path: [field], message: "required with outcome `found`" });
      }
      if (!place.sources?.length) {
        ctx.addIssue({ code: "custom", path: ["sources"], message: "outcome `found` needs one or more sources" });
      }
      // A count is the least that can be checked here: that the sources
      // agree is the Worker's judgement and the decider's to verify.
      if (place.confidence === "high" && new Set(place.sources?.map((s) => s.url)).size < 2) {
        ctx.addIssue({ code: "custom", path: ["confidence"], message: "`high` needs two sources; with one source use `medium` or `low`" });
      }
    } else {
      for (const field of pointFields) {
        if (place[field] !== undefined) {
          ctx.addIssue({ code: "custom", path: [field], message: `not accepted with outcome \`${place.outcome}\`` });
        }
      }
    }
  });

export const taskUsageInput = z.object({
  model: z.string().min(1).describe("The model id the work ran on."),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  costUsd: z.number().nonnegative().describe("Computed by you from your own price table."),
});

export const completeTaskTool = defineTool({
  name: "clear_complete_task",
  description:
    "WORKER TOOL (write). Report a claimed Task done. `result` is your raw output, kept for " +
    "audit only. For an `event.impact_prior.web` Task pass `cases` (one per historical " +
    "incident, each with its source, verbatim quote, figures and matched CLEAR Event) and " +
    "`methodVersion`; each case is stored as a `proposed` CaseProposal (a proposed signal) that a " +
    "named analyst accepts or rejects on its own; `cases: []` or no `cases` at all records " +
    "`no_prior_found` when you found nothing. For a `place_name.locate.web` Task pass `place` " +
    "(`found` with a point, the name found, a confidence and sources; or `not_found` / " +
    "`not_a_place` with the reason) and `methodVersion`; it is stored as a place proposal that " +
    "a named decider uses or ignores. clear-api refuses a point outside the country of the " +
    "place name (BAD_USER_INPUT, `POINT_OUTSIDE_COUNTRY`): the Task stays LEASED, so correct " +
    "the point and complete again, or answer `not_found`. Any other kind completes with `result` only. " +
    "Report `usage` when you can. clear-api validates " +
    "each case against the Event (hazard among its types, country, horizon, matched Event) " +
    "and answers BAD_USER_INPUT naming the bad field — fix the case and complete again, " +
    "do not fail the Task. A case whose URL was already proposed for the Event is skipped. Only the lease " +
    "owner, only while LEASED; CANCELLED in the result means the requester withdrew it and " +
    "your result was discarded. CONFLICT / NOT_LEASED means the Task is no longer yours " +
    "(completed, failed or cancelled elsewhere): stop, do not retry.",
  input: z
    .object({
      id: z.string().trim().min(1).describe("The Task id from clear_claim_tasks."),
      leaseToken: leaseTokenInput,
      result: z.record(z.string(), z.unknown()).describe("Raw output: what you searched, what you found, how you decided."),
      usage: taskUsageInput.optional(),
      cases: z
        .array(caseProposalInput)
        .max(CASE_LIMITS.cases)
        .optional()
        .describe("For an `event.impact_prior.web` Task: one entry per historical case; `[]` (or omitting it) records `no_prior_found`."),
      place: placeProposalInput
        .optional()
        .describe("For a `place_name.locate.web` Task, and required for it: the place proposal. Refused for every other kind."),
      methodVersion: z
        .string()
        .trim()
        .min(1)
        .optional()
        .describe(
          "The skill's version string that produced `cases` or `place`, e.g. `clear-impact-prior-web@0.5.0` or " +
            "`clear-place-research-web@0.1.0`. Required with a non-empty `cases` and with `place`.",
        ),
    })
    .superRefine((input, ctx) => {
      if (input.place && input.cases !== undefined) {
        ctx.addIssue({ code: "custom", path: ["place"], message: "a Task completes with `cases` or with `place`, never both" });
      }
      if (input.place && input.methodVersion === undefined) {
        ctx.addIssue({ code: "custom", path: ["methodVersion"], message: "required with place" });
      }
      if (input.cases?.length && input.methodVersion === undefined) {
        ctx.addIssue({ code: "custom", path: ["methodVersion"], message: "required with cases" });
      }
      const seen = new Set<string>();
      input.cases?.forEach((c, i) => {
        if (seen.has(c.sourceUrl)) {
          ctx.addIssue({ code: "custom", path: ["cases", i, "sourceUrl"], message: "repeats an earlier case: one case per URL" });
        }
        seen.add(c.sourceUrl);
      });
    }),
  output: z.object({ task: taskItem }),
  annotations: WRITE_ANNOTATIONS,
  async run(input, ctx) {
    if (input.place) {
      const placed = await ctx.upstream.request({
        document: COMPLETE_PLACE_TASK_DOCUMENT,
        variables: {
          ...compact({ id: input.id, leaseToken: input.leaseToken, result: input.result, usage: input.usage }),
          place: input.place,
          // The input check above requires it with a place.
          methodVersion: input.methodVersion ?? "",
        },
        toolName: ctx.toolName,
        signal: ctx.signal,
      });
      if (!placed.ok) return fail(placed.error);
      return ok({ task: toTaskItem(placed.data.completeTask) });
    }
    const res = await ctx.upstream.request({
      document: COMPLETE_TASK_DOCUMENT,
      variables: compact({
        id: input.id,
        leaseToken: input.leaseToken,
        result: input.result,
        usage: input.usage,
        cases: input.cases,
        methodVersion: input.methodVersion,
      }),
      toolName: ctx.toolName,
      signal: ctx.signal,
    });
    if (!res.ok) return fail(res.error);
    return ok({ task: toTaskItem(res.data.completeTask) });
  },
});
