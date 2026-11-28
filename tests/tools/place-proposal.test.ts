/**
 * clear_complete_task with a place proposal (ADR-0010 amendment): the typed
 * result of a `place_name.locate.web` Task. The tool sends the proposal
 * verbatim, checks locally what needs no database, and relays clear-api's
 * verdict on the point.
 */
import { afterEach, describe, expect, it } from "vitest";
import { connect, textJson, type Seam } from "../helpers/seam.js";

const WORKER_ENV = { CLEAR_MCP_WORKER: "1" } as const;
const TOKEN = "8c1f2a0e-0000-4000-8000-000000000002";
const METHOD = "clear-place-research-web@0.1.0";

const TASK = {
  id: "task-7",
  kind: "place_name.locate.web",
  subjectType: "unresolved_place_name",
  subjectId: "upn-1",
  payload: {
    name: "Um Dabakir",
    nameAr: "أم دباكر",
    countryCode: "SD",
    stateLocationId: "loc-state",
    stateName: "Blue Nile",
    signalIds: ["sig-1", "sig-2"],
  },
  status: "LEASED",
  leaseToken: TOKEN,
  leaseExpiresAt: "2026-11-28T14:15:00.000Z",
  attempts: 1,
  maxAttempts: 3,
  cancelRequestedAt: null,
  outcome: null,
  lastError: null,
  completedAt: null,
};

const FOUND = {
  outcome: "found",
  latitude: 11.7891,
  longitude: 34.3592,
  nameFound: "Um Dabakir",
  confidence: "medium",
  reason: "The OCHA settlement list gives a village of this name south of Damazin, as the post says.",
  sources: [{ url: "https://data.humdata.org/dataset/sudan-settlements", quote: "Um Dabakir, Bau locality, Blue Nile" }],
};

const completed = (outcome: string) => ({
  ...TASK,
  status: "COMPLETED",
  outcome,
  leaseExpiresAt: null,
  completedAt: "2026-11-28T14:20:00.000Z",
});

describe("clear_complete_task with a place proposal", () => {
  let seam: Seam;
  afterEach(async () => {
    await seam?.close();
  });

  const call = (args: Record<string, unknown>) =>
    seam.callTool("clear_complete_task", { id: "task-7", leaseToken: TOKEN, result: {}, ...args });

  it("the claim returns the payload a place research Worker starts from", async () => {
    seam = await connect({ env: WORKER_ENV, fixtures: { ClearClaimTasks: { data: { claimTasks: [TASK] } } } });
    const result = await seam.callTool("clear_claim_tasks", { kind: "place_name.locate.web" });
    expect(result.structuredContent).toEqual({ tasks: [TASK], count: 1 });
    expect(seam.requests[0]!.variables).toEqual({ kind: "place_name.locate.web", limit: 1 });
  });

  it("sends a found place and methodVersion verbatim, in a document of its own that declares $place", async () => {
    const done = completed("found");
    seam = await connect({ env: WORKER_ENV, fixtures: { ClearCompletePlaceTask: { data: { completeTask: done } } } });
    const result = await call({ result: { searched: [] }, place: FOUND, methodVersion: METHOD });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ task: done });
    expect(textJson(result)).toEqual(result.structuredContent);
    const [req] = seam.requests;
    expect(req!.operationName).toBe("ClearCompletePlaceTask");
    expect(req!.variables).toEqual({ id: "task-7", leaseToken: TOKEN, result: { searched: [] }, place: FOUND, methodVersion: METHOD });
    expect(req!.query).toMatch(/\$place: PlaceProposalInput!/);
    expect(req!.query).toMatch(/place: \$place/);
  });

  it("a completion with no place never declares $place, so it works against a clear-api without the type", async () => {
    const done = { ...completed(null as unknown as string), kind: "event.impact_prior.web", subjectType: "event" };
    seam = await connect({ env: WORKER_ENV, fixtures: { ClearCompleteTask: { data: { completeTask: done } } } });
    expect((await call({ cases: [] })).isError).toBeFalsy();
    const [req] = seam.requests;
    expect(req!.operationName).toBe("ClearCompleteTask");
    expect(req!.query).not.toMatch(/place|PlaceProposalInput/);
  });

  it("accepts high confidence with two sources", async () => {
    seam = await connect({ env: WORKER_ENV, fixtures: { ClearCompletePlaceTask: { data: { completeTask: completed("found") } } } });
    const place = { ...FOUND, confidence: "high", sources: [...FOUND.sources, { url: "https://www.openstreetmap.org/node/1", quote: "Um Dabakir" }] };
    expect((await call({ place, methodVersion: METHOD })).isError).toBeFalsy();
    expect(seam.requests[0]!.variables).toMatchObject({ place });
  });

  it("sends not_found and not_a_place with the reason and no point", async () => {
    for (const outcome of ["not_found", "not_a_place"]) {
      seam = await connect({ env: WORKER_ENV, fixtures: { ClearCompletePlaceTask: { data: { completeTask: completed(outcome) } } } });
      const place = { outcome, reason: "No map or report names it." };
      const result = await call({ place, methodVersion: METHOD });
      expect((result.structuredContent as { task: { outcome: string } }).task.outcome).toBe(outcome);
      expect(seam.requests[0]!.variables).toEqual({ id: "task-7", leaseToken: TOKEN, result: {}, place, methodVersion: METHOD });
      await seam.close();
    }
    // Sources are optional there: what the Worker read.
    seam = await connect({ env: WORKER_ENV, fixtures: { ClearCompletePlaceTask: { data: { completeTask: completed("not_a_place") } } } });
    const place = { outcome: "not_a_place", reason: "It is the name of a militia.", sources: FOUND.sources };
    expect((await call({ place, methodVersion: METHOD })).isError).toBeFalsy();
    expect(seam.requests[0]!.variables).toMatchObject({ place });
  });

  it("rejects a malformed place locally — nothing reaches clear-api", async () => {
    seam = await connect({ env: WORKER_ENV });
    const source = FOUND.sources[0]!;
    for (const args of [
      // A place needs a methodVersion.
      { place: FOUND },
      // A Task completes with cases or with a place, never both.
      { place: FOUND, cases: [], methodVersion: METHOD },
      // A known outcome and confidence.
      { place: { ...FOUND, outcome: "maybe" }, methodVersion: METHOD },
      { place: { ...FOUND, confidence: "certain" }, methodVersion: METHOD },
      // `found` has a point, a name, a confidence and a source.
      { place: { ...FOUND, latitude: undefined }, methodVersion: METHOD },
      { place: { ...FOUND, longitude: undefined }, methodVersion: METHOD },
      { place: { ...FOUND, nameFound: undefined }, methodVersion: METHOD },
      { place: { ...FOUND, confidence: undefined }, methodVersion: METHOD },
      { place: { ...FOUND, sources: [] }, methodVersion: METHOD },
      { place: { ...FOUND, sources: undefined }, methodVersion: METHOD },
      // Coordinate ranges.
      { place: { ...FOUND, latitude: 91 }, methodVersion: METHOD },
      { place: { ...FOUND, longitude: -181 }, methodVersion: METHOD },
      // A source is an absolute http(s) URL and a quote.
      { place: { ...FOUND, sources: [{ ...source, url: "ftp://example.test/x" }] }, methodVersion: METHOD },
      { place: { ...FOUND, sources: [{ ...source, url: "data.humdata.org/x" }] }, methodVersion: METHOD },
      { place: { ...FOUND, sources: [{ ...source, quote: "  " }] }, methodVersion: METHOD },
      // A URL that the parser would repair is not sent as written.
      { place: { ...FOUND, sources: [{ ...source, url: "https:data.humdata.org/x" }] }, methodVersion: METHOD },
      // `high` needs two sources, by URL.
      { place: { ...FOUND, confidence: "high" }, methodVersion: METHOD },
      { place: { ...FOUND, confidence: "high", sources: [source, { ...source, quote: "again" }] }, methodVersion: METHOD },
      // The limits: 20 sources, a 2000-character reason.
      { place: { ...FOUND, sources: Array.from({ length: 21 }, (_, i) => ({ ...source, url: `https://example.test/${i}` })) }, methodVersion: METHOD },
      { place: { ...FOUND, reason: "x".repeat(2001) }, methodVersion: METHOD },
      { place: { ...FOUND, reason: " " }, methodVersion: METHOD },
      // `not_found` and `not_a_place` take the reason and no point.
      { place: { outcome: "not_found" }, methodVersion: METHOD },
      { place: { outcome: "not_found", reason: "r", latitude: 11.7, longitude: 34.3 }, methodVersion: METHOD },
      { place: { outcome: "not_a_place", reason: "r", confidence: "high" }, methodVersion: METHOD },
      { place: { outcome: "not_a_place", reason: "r", nameFound: "X" }, methodVersion: METHOD },
    ]) {
      const r = await call(args);
      expect(r.isError, JSON.stringify(args).slice(0, 200)).toBe(true);
    }
    expect(seam.requests).toHaveLength(0);
  });

  it("relays clear-api's refusal of a point outside the country, with its subCode", async () => {
    seam = await connect({
      env: WORKER_ENV,
      fixtures: {
        ClearCompletePlaceTask: {
          errors: [
            {
              message: "The point (61, 75) is outside the country of this place name (SD).",
              extensions: { code: "BAD_USER_INPUT", subCode: "POINT_OUTSIDE_COUNTRY" },
            },
          ],
        },
      },
    });
    const r = await call({ place: FOUND, methodVersion: METHOD });
    expect(r.isError).toBe(true);
    expect(textJson(r)).toMatchObject({
      code: "BAD_USER_INPUT",
      subCode: "POINT_OUTSIDE_COUNTRY",
      message: expect.stringContaining("outside the country"),
    });
  });
});
