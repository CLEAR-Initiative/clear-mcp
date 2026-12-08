/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type AlertOrderBy =
  /** Oldest first by event.firstSignalCreatedAt. */
  | 'CREATED_ASC'
  /** Newest first by event.firstSignalCreatedAt. */
  | 'CREATED_DESC'
  /** Lowest event severity first. */
  | 'SEVERITY_ASC'
  /** Highest event severity first. */
  | 'SEVERITY_DESC';

/** Publication status of an alert. */
export type AlertStatus =
  | 'archived'
  | 'draft'
  | 'published';

export type AlertsPageInput = {
  /**
   * Glide codes — alert event must contain at least one of these in its
   * `types` array. Case-sensitive.
   */
  eventTypes?: Array<string> | null | undefined;
  /** Filter on event.firstSignalCreatedAt — inclusive. */
  from?: string | null | undefined;
  /** Hide isDummy events when false (default). */
  includeDummy?: boolean | null | undefined;
  /**
   * Whether rows whose severity is unknown (null) are included.
   *
   * Defaults to the behaviour of whichever filter is in use: **true** with a
   * range, because asking for 3-5 is not a claim that the unknown ones fall
   * outside it (and every existing caller relies on this); **false** with a
   * list, because naming severity 4 and 5 should return severity 4 and 5. Set
   * it explicitly for a strict range or a list that also surfaces unknowns.
   * Without a severity filter it has no effect.
   */
  includeUnknownSeverity?: boolean | null | undefined;
  /** Page size — clamped to [1, 100]. Default 25. */
  limit?: number | null | undefined;
  /**
   * Restrict to alerts whose event sits under this location (or any of
   * its descendants).
   */
  locationId?: string | null | undefined;
  /**
   * Like `locationId`, for several locations: keeps alerts whose event
   * sits under any of them or under `locationId`. An empty list is no filter.
   */
  locationIds?: Array<string> | null | undefined;
  /** Zero-based row offset. Default 0. */
  offset?: number | null | undefined;
  orderBy?: AlertOrderBy | null | undefined;
  /**
   * Exact severities to match (1-5), e.g. [1, 5] for "only the mildest and
   * the most severe". Mutually exclusive with `severityMin`/`severityMax` —
   * passing a range AND a list is rejected rather than resolved by precedence.
   * An empty list is no filter.
   *
   * Unlike a range, a list is LITERAL: it returns those severities and nothing
   * else, so unknown-severity rows are excluded unless
   * `includeUnknownSeverity` says otherwise.
   */
  severities?: Array<number> | null | undefined;
  /**
   * Inclusive upper bound on event severity (1-5). Mutually exclusive with
   * `severities`.
   */
  severityMax?: number | null | undefined;
  /**
   * Inclusive lower bound on event severity (1-5). Mutually exclusive with
   * `severities`.
   */
  severityMin?: number | null | undefined;
  status?: AlertStatus | null | undefined;
  /** Apply a team's location-scope filter to the underlying events. */
  teamId?: string | null | undefined;
  /** Filter on event.firstSignalCreatedAt — inclusive. */
  to?: string | null | undefined;
};

/** One figure a case's source gives. */
export type CaseFigureInput = {
  lowerBound?: number | null | undefined;
  /**
   * One of `people_affected`, `people_displaced_new`,
   * `people_displaced_cumulative`, `people_in_need`, `people_targeted`,
   * `people_reached`, `households_affected`.
   */
  metric: string;
  populationGroup?: string | null | undefined;
  unit?: string | null | undefined;
  upperBound?: number | null | undefined;
  /** Non-negative. With bounds, `lowerBound ≤ value ≤ upperBound`. */
  value: number;
};

/**
 * One case a web Worker proposes on completing an
 * `event.impact_prior.web` Task (V4).
 */
export type CaseProposalInput = {
  figures?: Array<CaseFigureInput> | null | undefined;
  /** `district` or `country`. */
  geographicScope: string;
  /** Must be one of the Event's `types`. */
  hazardType: string;
  /** A CLEAR location in the Event's country, if resolved. */
  locationId?: string | null | undefined;
  locationLabel: string;
  /**
   * The CLEAR Event this case describes, if the Worker found one: it must
   * exist, not be the Event being enriched, manifest the case's hazard and
   * sit in the same country.
   */
  matchedEventId?: string | null | undefined;
  /** When the incident happened: within the request's horizon, not in the future. */
  occurredAt: string;
  /** The source's own words, verbatim. */
  quote: string;
  /** Absolute http(s) URL; one case per URL per Event. */
  sourceUrl: string;
};

/**
 * Durable enrichment status for the Dagster drain. PENDING = needs
 * (re)enrichment (set on crisis create / event add / event remove);
 * ENRICHED = narrative/scenarios/needs-analysis current.
 */
export type CrisisEnrichmentStatus =
  | 'ENRICHED'
  | 'PENDING';

/**
 * Half-open date window (from inclusive, to exclusive) used to
 * filter `searchKnowledgebase` by the chunk's extracted event
 * window. Chunks whose time_range overlaps the window match.
 */
export type DateRangeInput = {
  from?: string | null | undefined;
  to?: string | null | undefined;
};

export type EntityKind =
  | 'alert'
  | 'event'
  | 'signal';

export type EntityStatsInput = {
  entity: EntityKind;
  eventTypes?: Array<string> | null | undefined;
  from?: string | null | undefined;
  groupBy?: StatsGroupBy | null | undefined;
  includeDummy?: boolean | null | undefined;
  /**
   * Whether rows whose severity is unknown (null) are included.
   *
   * Defaults to the behaviour of whichever filter is in use: **true** with a
   * range, because asking for 3-5 is not a claim that the unknown ones fall
   * outside it (and every existing caller relies on this); **false** with a
   * list, because naming severity 4 and 5 should return severity 4 and 5. Set
   * it explicitly for a strict range or a list that also surfaces unknowns.
   * Without a severity filter it has no effect.
   */
  includeUnknownSeverity?: boolean | null | undefined;
  locationId?: string | null | undefined;
  /**
   * Like `locationId`, for several locations: keeps rows under any of
   * them or under `locationId`. An empty list is no filter.
   */
  locationIds?: Array<string> | null | undefined;
  /**
   * Exact severities to match (1-5), e.g. [1, 5] for "only the mildest and
   * the most severe". Mutually exclusive with `severityMin`/`severityMax` —
   * passing a range AND a list is rejected rather than resolved by precedence.
   * An empty list is no filter.
   *
   * Unlike a range, a list is LITERAL: it returns those severities and nothing
   * else, so unknown-severity rows are excluded unless
   * `includeUnknownSeverity` says otherwise.
   */
  severities?: Array<number> | null | undefined;
  severityMax?: number | null | undefined;
  severityMin?: number | null | undefined;
  teamId?: string | null | undefined;
  to?: string | null | undefined;
};

export type EventOrderBy =
  /** Oldest first by firstSignalCreatedAt. */
  | 'CREATED_ASC'
  /** Newest first by firstSignalCreatedAt. */
  | 'CREATED_DESC'
  /** Oldest signal first (lastSignalCreatedAt). */
  | 'LAST_SIGNAL_ASC'
  /** Newest signal first (lastSignalCreatedAt). */
  | 'LAST_SIGNAL_DESC'
  | 'SEVERITY_ASC'
  | 'SEVERITY_DESC';

export type EventsPageInput = {
  eventTypes?: Array<string> | null | undefined;
  /** Filter on event.firstSignalCreatedAt — inclusive. */
  from?: string | null | undefined;
  includeDummy?: boolean | null | undefined;
  /**
   * Whether rows whose severity is unknown (null) are included.
   *
   * Defaults to the behaviour of whichever filter is in use: **true** with a
   * range, because asking for 3-5 is not a claim that the unknown ones fall
   * outside it (and every existing caller relies on this); **false** with a
   * list, because naming severity 4 and 5 should return severity 4 and 5. Set
   * it explicitly for a strict range or a list that also surfaces unknowns.
   * Without a severity filter it has no effect.
   */
  includeUnknownSeverity?: boolean | null | undefined;
  limit?: number | null | undefined;
  locationId?: string | null | undefined;
  /**
   * Like `locationId`, for several locations: keeps rows under any of
   * them or under `locationId`. An empty list is no filter.
   */
  locationIds?: Array<string> | null | undefined;
  offset?: number | null | undefined;
  orderBy?: EventOrderBy | null | undefined;
  /**
   * Exact severities to match (1-5), e.g. [1, 5] for "only the mildest and
   * the most severe". Mutually exclusive with `severityMin`/`severityMax` —
   * passing a range AND a list is rejected rather than resolved by precedence.
   * An empty list is no filter.
   *
   * Unlike a range, a list is LITERAL: it returns those severities and nothing
   * else, so unknown-severity rows are excluded unless
   * `includeUnknownSeverity` says otherwise.
   */
  severities?: Array<number> | null | undefined;
  severityMax?: number | null | undefined;
  severityMin?: number | null | undefined;
  teamId?: string | null | undefined;
  to?: string | null | undefined;
};

/** What a piece of user feedback is about. */
export type FeedbackTargetType =
  | 'crisis'
  | 'event'
  | 'signal';

/** Filters for the `feedbacks` list. Every field is optional. */
export type FeedbacksPageInput = {
  /** Only feedback created at or after this time. */
  from?: string | null | undefined;
  /** Page size. Default 25, at most 100. */
  limit?: number | null | undefined;
  offset?: number | null | undefined;
  /** Highest rating to return, 1 to 5. The app stores 5 for "Helpful". */
  ratingMax?: number | null | undefined;
  /** Lowest rating to return, 1 to 5. The app stores 1 for "Issues". */
  ratingMin?: number | null | undefined;
  /** Only feedback about this kind of thing. */
  targetType?: FeedbackTargetType | null | undefined;
  /** Only feedback created at or before this time. */
  to?: string | null | undefined;
  /** Only feedback from this user. */
  userId?: string | null | undefined;
};

/**
 * Optional filters applied BEFORE the retrieval step — array
 * filters use overlap semantics (any-of), the time range uses
 * inclusive intersection. Leave a field null to skip that filter.
 */
export type KnowledgebaseFilters = {
  /**
   * Ranking HINT, not an exclusion: give this team's own uploaded documents
   * (`team_id` match) more weight by promoting them a few ranks in the TOPICAL
   * fusion — the shared corpus is still searched and returned. Set by the
   * analysis generator to the team whose analysis is being generated so its
   * uploads carry extra weight; ordinary search omits it. Report tier only.
   */
  boostTeamUploadsId?: string | number | null | undefined;
  /**
   * Scope to one country: keep only chunks tagged with a location in this
   * A0's subtree (itself or any descendant admin unit). Chunk locations are
   * resolved to leaf admin ids, so a bare `locationIds=[A0]` would miss them —
   * this expands the A0 to its subtree server-side via the locations tree. The
   * situation-analysis RAG uses this so a country's analysis never cites reports
   * about another country.
   */
  countryLocationId?: string | null | undefined;
  /**
   * Restrict to rows written by the currently-configured
   * embedding provider + model. Default true — mixing embedding
   * spaces yields meaningless distances. Set false only when
   * inspecting historical rows via BM25-only search (no vector
   * step will be run for filtered-out rows).
   */
  currentEmbeddingModelOnly?: boolean | null | undefined;
  /** Match rows tagged with ANY of these event-type tags. */
  eventTypes?: Array<string> | null | undefined;
  /**
   * Infographic search (Cap 2): keep only figure-transcription chunks
   * (those with a `figureS3Key`). Combine with a topical `query` to find
   * the charts/maps/tables most relevant to a question, then read
   * `figureImageUrl` on each hit for the cropped image. Only affects the
   * `report` tier — the `incident` tier has no figures. Default false.
   */
  figuresOnly?: boolean | null | undefined;
  /** Match rows tagged with ANY of these `locations.id` values. */
  locationIds?: Array<string> | null | undefined;
  /** Match rows tagged with ANY of these SAF sectors. */
  needSectors?: Array<string> | null | undefined;
  /**
   * Team-scoped reads (Cap 1): return only documents uploaded on behalf of
   * this team (`team_id` match). Set only on team uploads, so this EXCLUDES the
   * shared ReliefWeb corpus — use it to show a team just its own uploads.
   * Report tier only. Omit to search everything the reader may see.
   */
  teamId?: string | number | null | undefined;
  /** Match rows whose extracted event window overlaps this range. */
  timeRange?: DateRangeInput | null | undefined;
};

/** How sure the Worker is of a `found` proposal. */
export type PlaceProposalConfidence =
  | 'high'
  | 'low'
  | 'medium';

/**
 * The place proposal a Worker sends when it completes a
 * `place_name.locate.web` Task. `found` needs `latitude`,
 * `longitude`, `nameFound`, `confidence` and one or more
 * `sources`. `not_found` and `not_a_place` need the `reason` and
 * take no point, no name and no confidence.
 */
export type PlaceProposalInput = {
  /** With `found`. */
  confidence?: PlaceProposalConfidence | null | undefined;
  /** With `found`: must be inside the country of the place name. */
  latitude?: number | null | undefined;
  longitude?: number | null | undefined;
  /** With `found`: the name of the place as the sources give it. */
  nameFound?: string | null | undefined;
  outcome: PlaceProposalOutcome;
  /** Why this result. At most 2000 characters. */
  reason: string;
  /** At most 20. Required with `found`. */
  sources?: Array<PlaceProposalSourceInput> | null | undefined;
};

/** What a place research Task found. */
export type PlaceProposalOutcome =
  /** The Worker found the place. The proposal has a point. */
  | 'found'
  /** The spelling does not name a place. */
  | 'not_a_place'
  /** The Worker did not find the place. */
  | 'not_found';

/** One source a Worker cites for a place proposal. */
export type PlaceProposalSourceInput = {
  /** The source's own words, verbatim. */
  quote: string;
  /** Absolute http(s) URL. */
  url: string;
};

export type SignalOrderBy =
  /** Oldest first by publishedAt. */
  | 'PUBLISHED_ASC'
  /** Newest first by publishedAt. */
  | 'PUBLISHED_DESC'
  | 'SEVERITY_ASC'
  | 'SEVERITY_DESC';

/**
 * Durable processing status for the Dagster event-driven drain (pending
 * work only; see `retracted`). NEW = awaiting first grouping; PROCESSED =
 * classify→group→alert done; FAILED = terminal failure; NEEDS_RECOMPUTE =
 * grouped, then changed (content revision or retraction flip), so its events
 * must be re-aggregated from their live members.
 */
export type SignalStatus =
  | 'FAILED'
  | 'NEEDS_RECOMPUTE'
  | 'NEW'
  | 'PROCESSED';

export type SignalsPageInput = {
  /** Filter on signal.publishedAt — inclusive. */
  from?: string | null | undefined;
  includeDummy?: boolean | null | undefined;
  /**
   * Whether rows whose severity is unknown (null) are included.
   *
   * Defaults to the behaviour of whichever filter is in use: **true** with a
   * range, because asking for 3-5 is not a claim that the unknown ones fall
   * outside it (and every existing caller relies on this); **false** with a
   * list, because naming severity 4 and 5 should return severity 4 and 5. Set
   * it explicitly for a strict range or a list that also surfaces unknowns.
   * Without a severity filter it has no effect.
   */
  includeUnknownSeverity?: boolean | null | undefined;
  limit?: number | null | undefined;
  locationId?: string | null | undefined;
  /**
   * Like `locationId`, for several locations: keeps rows under any of
   * them or under `locationId`. An empty list is no filter.
   */
  locationIds?: Array<string> | null | undefined;
  offset?: number | null | undefined;
  orderBy?: SignalOrderBy | null | undefined;
  /**
   * Exact severities to match (1-5), e.g. [1, 5] for "only the mildest and
   * the most severe". Mutually exclusive with `severityMin`/`severityMax` —
   * passing a range AND a list is rejected rather than resolved by precedence.
   * An empty list is no filter.
   *
   * Unlike a range, a list is LITERAL: it returns those severities and nothing
   * else, so unknown-severity rows are excluded unless
   * `includeUnknownSeverity` says otherwise.
   */
  severities?: Array<number> | null | undefined;
  severityMax?: number | null | undefined;
  severityMin?: number | null | undefined;
  /** Restrict to signals whose source name is in this list (e.g. ["acled","gdacs"]). */
  sourceNames?: Array<string> | null | undefined;
  teamId?: string | null | undefined;
  to?: string | null | undefined;
};

export type StatsGroupBy =
  /**
   * Group by day / week / month of the entity's primary timestamp.
   * Buckets are returned with ISO-8601 keys (`YYYY-MM-DD`, `YYYY-Www`,
   * `YYYY-MM`).
   */
  | 'day'
  | 'month'
  /** Single bucket — just `total`. Use this for "how many X" queries. */
  | 'none'
  /** Group by integer severity (1-5). */
  | 'severity'
  /**
   * Group by event/signal type (event.types[] is unnested; signals use
   * their source name as the type proxy).
   */
  | 'type'
  | 'week';

/**
 * Lifecycle of a Task. PENDING → LEASED (claimed) → COMPLETED | FAILED;
 * PENDING or LEASED → CANCELLED. An expired lease returns the Task to
 * PENDING lazily, at the next claim. Tasks are never deleted.
 */
export type TaskStatus =
  | 'CANCELLED'
  | 'COMPLETED'
  | 'FAILED'
  | 'LEASED'
  | 'PENDING';

/**
 * Spend a Worker reports when completing a Task. Cost is computed by the
 * caller from its own price table.
 */
export type TaskUsageInput = {
  costUsd: number;
  inputTokens: number;
  model: string;
  outputTokens: number;
};

export type ClearLocationIndexQueryVariables = Exact<{ [key: string]: never; }>;


export type ClearLocationIndexQuery = { countries: Array<{ id: string, name: string, level: number, pCode: string | null, ancestorIds: Array<string> }>, states: Array<{ id: string, name: string, level: number, pCode: string | null, ancestorIds: Array<string> }>, districts: Array<{ id: string, name: string, level: number, pCode: string | null, ancestorIds: Array<string> }> };

export type IndexedLocationFragment = { id: string, name: string, level: number, pCode: string | null, ancestorIds: Array<string> };

export type ClearSelfCheckQueryVariables = Exact<{ [key: string]: never; }>;


export type ClearSelfCheckQuery = { me: { id: string, role: string | null, isActive: boolean | null } | null };

export type ClearClaimTasksMutationVariables = Exact<{
  kind: string;
  limit?: number | null | undefined;
}>;


export type ClearClaimTasksMutation = { claimTasks: Array<{ id: string, kind: string, subjectType: string, subjectId: string, payload: unknown, status: TaskStatus, leaseToken: string | null, leaseExpiresAt: string | null, attempts: number, maxAttempts: number, cancelRequestedAt: string | null, outcome: string | null, lastError: string | null, completedAt: string | null }> };

export type ClearCompleteTaskMutationVariables = Exact<{
  id: string;
  leaseToken: string;
  result: unknown;
  usage?: TaskUsageInput | null | undefined;
  cases?: Array<CaseProposalInput> | CaseProposalInput | null | undefined;
  methodVersion?: string | null | undefined;
}>;


export type ClearCompleteTaskMutation = { completeTask: { id: string, kind: string, subjectType: string, subjectId: string, payload: unknown, status: TaskStatus, leaseToken: string | null, leaseExpiresAt: string | null, attempts: number, maxAttempts: number, cancelRequestedAt: string | null, outcome: string | null, lastError: string | null, completedAt: string | null } };

export type ClearCompletePlaceTaskMutationVariables = Exact<{
  id: string;
  leaseToken: string;
  result: unknown;
  usage?: TaskUsageInput | null | undefined;
  place: PlaceProposalInput;
  methodVersion: string;
}>;


export type ClearCompletePlaceTaskMutation = { completeTask: { id: string, kind: string, subjectType: string, subjectId: string, payload: unknown, status: TaskStatus, leaseToken: string | null, leaseExpiresAt: string | null, attempts: number, maxAttempts: number, cancelRequestedAt: string | null, outcome: string | null, lastError: string | null, completedAt: string | null } };

export type ClearCountQueryVariables = Exact<{
  input: EntityStatsInput;
}>;


export type ClearCountQuery = { entityStats: { total: number, buckets: Array<{ key: string, count: number }> } };

export type ClearListCrisesQueryVariables = Exact<{ [key: string]: never; }>;


export type ClearListCrisesQuery = { crises: Array<{ id: string, severity: number, enrichmentStatus: CrisisEnrichmentStatus, title: string | null, summary: string | null, populationAffected: string | null, populationInArea: string | null, createdAt: string, updatedAt: string, generalLocation: { id: string, name: string, level: number } | null, events: Array<{ id: string }> }> };

export type ClearGetCrisisQueryVariables = Exact<{
  id: string;
}>;


export type ClearGetCrisisQuery = { crisis: { id: string, severity: number, enrichmentStatus: CrisisEnrichmentStatus, title: string | null, summary: string | null, scenarios: unknown, needs: unknown, populationAffected: string | null, populationInArea: string | null, createdAt: string, updatedAt: string, generalLocation: { id: string, name: string, level: number } | null, events: Array<{ id: string }> } | null };

export type ClearFailTaskMutationVariables = Exact<{
  id: string;
  leaseToken: string;
  error: string;
}>;


export type ClearFailTaskMutation = { failTask: { id: string, kind: string, subjectType: string, subjectId: string, payload: unknown, status: TaskStatus, leaseToken: string | null, leaseExpiresAt: string | null, attempts: number, maxAttempts: number, cancelRequestedAt: string | null, outcome: string | null, lastError: string | null, completedAt: string | null } };

export type ClearGetAlertQueryVariables = Exact<{
  id: string;
}>;


export type ClearGetAlertQuery = { alert: { id: string, status: AlertStatus, createdAt: string, updatedAt: string, event: { id: string, severity: number | null, types: Array<string>, title: string | null, description: string | null, firstSignalCreatedAt: string, lastSignalCreatedAt: string, startedAt: string | null, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null } } | null };

export type ClearGetDatapointsQueryVariables = Exact<{
  locationId?: string | null | undefined;
  windowKind: string;
  windowStart: string;
  windowEnd: string;
  schemaVersion?: string | null | undefined;
  asOf?: string | null | undefined;
}>;


export type ClearGetDatapointsQuery = { aggregatedDatapoint: { id: string, locationId: string | null, windowKind: string, windowStart: string, windowEnd: string, schemaVersion: string, computedAt: string, onDemand: boolean, reportCount: number, dataQualityScore: number, contributingReportIds: Array<string>, oldestSourceAt: string, newestSourceAt: string, data: unknown } | null };

export type ClearGetEventQueryVariables = Exact<{
  id: string;
}>;


export type ClearGetEventQuery = { event: { id: string, severity: number | null, types: Array<string>, title: string | null, description: string | null, firstSignalCreatedAt: string, lastSignalCreatedAt: string, startedAt: string | null, casualties: number | null, populationAffected: string | null, populationDisplaced: string | null, rank: number, isDummy: boolean, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null, alerts: Array<{ id: string, status: AlertStatus }>, signals: Array<{ id: string, publishedAt: string, source: { name: string } }> } | null };

export type ClearGetSignalQueryVariables = Exact<{
  id: string;
}>;


export type ClearGetSignalQuery = { signal: { id: string, status: SignalStatus, publishedAt: string, collectedAt: string, processedAt: string | null, severity: number | null, casualties: number | null, url: string | null, externalId: string | null, isDummy: boolean, title: string | null, description: string | null, source: { name: string, type: string, reliability: number | null }, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null, events: Array<{ id: string }> } | null };

export type ClearHeartbeatTaskMutationVariables = Exact<{
  id: string;
  leaseToken: string;
}>;


export type ClearHeartbeatTaskMutation = { heartbeatTask: { id: string, kind: string, subjectType: string, subjectId: string, payload: unknown, status: TaskStatus, leaseToken: string | null, leaseExpiresAt: string | null, attempts: number, maxAttempts: number, cancelRequestedAt: string | null, outcome: string | null, lastError: string | null, completedAt: string | null } };

export type ClearListAlertsQueryVariables = Exact<{
  input?: AlertsPageInput | null | undefined;
}>;


export type ClearListAlertsQuery = { alertsPage: { totalCount: number, hasMore: boolean, items: Array<{ id: string, status: AlertStatus, createdAt: string, event: { id: string, severity: number | null, types: Array<string>, title: string | null, description: string | null, firstSignalCreatedAt: string, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null } }> } };

export type ClearListEventsQueryVariables = Exact<{
  input?: EventsPageInput | null | undefined;
}>;


export type ClearListEventsQuery = { eventsPage: { totalCount: number, hasMore: boolean, items: Array<{ id: string, severity: number | null, types: Array<string>, title: string | null, description: string | null, firstSignalCreatedAt: string, lastSignalCreatedAt: string, startedAt: string | null, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null, signals: Array<{ id: string }> }> } };

export type ClearListFeedbackQueryVariables = Exact<{
  input?: FeedbacksPageInput | null | undefined;
}>;


export type ClearListFeedbackQuery = { feedbacks: { totalCount: number, hasMore: boolean, items: Array<{ id: string, createdAt: string, rating: number, text: string | null, targetType: FeedbackTargetType | null, targetId: string | null, user: { id: string, name: string }, event: { title: string | null } | null, signal: { title: string | null } | null, crisis: { title: string | null } | null }> } };

export type ClearListFiguresQueryVariables = Exact<{
  reportId?: string | null | undefined;
  locationIds?: Array<string> | string | null | undefined;
  eventTypes?: Array<string> | string | null | undefined;
  needSectors?: Array<string> | string | null | undefined;
  kinds?: Array<string> | string | null | undefined;
  timeRangeStart?: string | null | undefined;
  timeRangeEnd?: string | null | undefined;
  first?: number | null | undefined;
  after?: string | null | undefined;
}>;


export type ClearListFiguresQuery = { reportFigures: Array<{ id: string, reportId: string, reportTitle: string, sourceUrl: string, pageNumber: number, kind: string, isFullPage: boolean, s3Key: string, locationIds: Array<string>, eventTypes: Array<string>, needSectors: Array<string>, timeRangeStart: string | null, timeRangeEnd: string | null, title: string | null, description: string | null, transcription: unknown }> };

export type ClearListSignalsQueryVariables = Exact<{
  input?: SignalsPageInput | null | undefined;
}>;


export type ClearListSignalsQuery = { signalsPage: { totalCount: number, hasMore: boolean, items: Array<{ id: string, publishedAt: string, severity: number | null, url: string | null, title: string | null, description: string | null, source: { name: string }, originLocation: { id: string, name: string, level: number } | null, destinationLocation: { id: string, name: string, level: number } | null, generalLocation: { id: string, name: string, level: number } | null }> } };

export type ClearRejectedCaseUrlsQueryVariables = Exact<{
  eventId: string;
}>;


export type ClearRejectedCaseUrlsQuery = { rejectedCaseUrls: Array<string> };

export type ClearSearchKnowledgeBaseQueryVariables = Exact<{
  query: string;
  filters?: KnowledgebaseFilters | null | undefined;
  limit?: number | null | undefined;
}>;


export type ClearSearchKnowledgeBaseQuery = { searchKnowledgebase: Array<{ id: string, reportId: string, reportTitle: string, sourceUrl: string, publishedAt: string | null, pageStart: number, pageEnd: number, score: number, locationIds: Array<string>, eventTypes: Array<string>, needSectors: Array<string>, figureKind: string | null, chunkText: string }> };

export type ClearGetSituationAnalysisQueryVariables = Exact<{
  countryLocationId: string;
  year?: number | null | undefined;
  windowKind?: string | null | undefined;
  windowStart?: string | null | undefined;
  schemaVersion?: string | null | undefined;
}>;


export type ClearGetSituationAnalysisQuery = { situationAnalysis: { id: string, countryLocationId: string, windowKind: string, windowStart: string, windowEnd: string, schemaVersion: string, generatedAt: string, generatedByModel: string, sourceReportIds: Array<string>, data: unknown } | null };

export type SituationAnalysisFieldsFragment = { id: string, countryLocationId: string, windowKind: string, windowStart: string, windowEnd: string, schemaVersion: string, generatedAt: string, generatedByModel: string, sourceReportIds: Array<string>, data: unknown };

export type ClearSituationAnalysisHistoryQueryVariables = Exact<{
  countryLocationId: string;
  limit?: number | null | undefined;
  schemaVersion?: string | null | undefined;
}>;


export type ClearSituationAnalysisHistoryQuery = { situationAnalysesForCountry: Array<{ id: string, countryLocationId: string, windowKind: string, windowStart: string, windowEnd: string, schemaVersion: string, generatedAt: string, generatedByModel: string, sourceReportIds: Array<string>, data: unknown }> };

export type ClearWhoamiQueryVariables = Exact<{ [key: string]: never; }>;


export type ClearWhoamiQuery = { me: { id: string, name: string, role: string | null, language: string, isActive: boolean | null, defaultTeam: { id: string, name: string } | null } | null, myTeams: Array<{ id: string, name: string, slug: string, locations: Array<{ id: string, name: string, level: number }> }> };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const IndexedLocationFragmentDoc = new TypedDocumentString(`
    fragment IndexedLocation on Location {
  id
  name
  level
  pCode
  ancestorIds
}
    `, {"fragmentName":"IndexedLocation"}) as unknown as TypedDocumentString<IndexedLocationFragment, unknown>;
export const SituationAnalysisFieldsFragmentDoc = new TypedDocumentString(`
    fragment SituationAnalysisFields on SituationAnalysis {
  id
  countryLocationId
  windowKind
  windowStart
  windowEnd
  schemaVersion
  generatedAt
  generatedByModel
  sourceReportIds
  data
}
    `, {"fragmentName":"SituationAnalysisFields"}) as unknown as TypedDocumentString<SituationAnalysisFieldsFragment, unknown>;
export const ClearLocationIndexDocument = new TypedDocumentString(`
    query ClearLocationIndex {
  countries: locations(level: 0) {
    ...IndexedLocation
  }
  states: locations(level: 1) {
    ...IndexedLocation
  }
  districts: locations(level: 2) {
    ...IndexedLocation
  }
}
    fragment IndexedLocation on Location {
  id
  name
  level
  pCode
  ancestorIds
}`) as unknown as TypedDocumentString<ClearLocationIndexQuery, ClearLocationIndexQueryVariables>;
export const ClearSelfCheckDocument = new TypedDocumentString(`
    query ClearSelfCheck {
  me {
    id
    role
    isActive
  }
}
    `) as unknown as TypedDocumentString<ClearSelfCheckQuery, ClearSelfCheckQueryVariables>;
export const ClearClaimTasksDocument = new TypedDocumentString(`
    mutation ClearClaimTasks($kind: String!, $limit: Int) {
  claimTasks(kind: $kind, limit: $limit) {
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
    `) as unknown as TypedDocumentString<ClearClaimTasksMutation, ClearClaimTasksMutationVariables>;
export const ClearCompleteTaskDocument = new TypedDocumentString(`
    mutation ClearCompleteTask($id: String!, $leaseToken: String!, $result: JSON!, $usage: TaskUsageInput, $cases: [CaseProposalInput!], $methodVersion: String) {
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
    `) as unknown as TypedDocumentString<ClearCompleteTaskMutation, ClearCompleteTaskMutationVariables>;
export const ClearCompletePlaceTaskDocument = new TypedDocumentString(`
    mutation ClearCompletePlaceTask($id: String!, $leaseToken: String!, $result: JSON!, $usage: TaskUsageInput, $place: PlaceProposalInput!, $methodVersion: String!) {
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
    `) as unknown as TypedDocumentString<ClearCompletePlaceTaskMutation, ClearCompletePlaceTaskMutationVariables>;
export const ClearCountDocument = new TypedDocumentString(`
    query ClearCount($input: EntityStatsInput!) {
  entityStats(input: $input) {
    total
    buckets {
      key
      count
    }
  }
}
    `) as unknown as TypedDocumentString<ClearCountQuery, ClearCountQueryVariables>;
export const ClearListCrisesDocument = new TypedDocumentString(`
    query ClearListCrises {
  crises {
    id
    severity
    enrichmentStatus
    title
    summary
    populationAffected
    populationInArea
    createdAt
    updatedAt
    generalLocation {
      id
      name
      level
    }
    events {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ClearListCrisesQuery, ClearListCrisesQueryVariables>;
export const ClearGetCrisisDocument = new TypedDocumentString(`
    query ClearGetCrisis($id: String!) {
  crisis(id: $id) {
    id
    severity
    enrichmentStatus
    title
    summary
    scenarios
    needs
    populationAffected
    populationInArea
    createdAt
    updatedAt
    generalLocation {
      id
      name
      level
    }
    events {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ClearGetCrisisQuery, ClearGetCrisisQueryVariables>;
export const ClearFailTaskDocument = new TypedDocumentString(`
    mutation ClearFailTask($id: String!, $leaseToken: String!, $error: String!) {
  failTask(id: $id, leaseToken: $leaseToken, error: $error) {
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
    `) as unknown as TypedDocumentString<ClearFailTaskMutation, ClearFailTaskMutationVariables>;
export const ClearGetAlertDocument = new TypedDocumentString(`
    query ClearGetAlert($id: String!) {
  alert(id: $id) {
    id
    status
    createdAt
    updatedAt
    event {
      id
      severity
      types
      title
      description
      firstSignalCreatedAt
      lastSignalCreatedAt
      startedAt
      originLocation {
        id
        name
        level
      }
      destinationLocation {
        id
        name
        level
      }
      generalLocation {
        id
        name
        level
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearGetAlertQuery, ClearGetAlertQueryVariables>;
export const ClearGetDatapointsDocument = new TypedDocumentString(`
    query ClearGetDatapoints($locationId: String, $windowKind: String!, $windowStart: DateTime!, $windowEnd: DateTime!, $schemaVersion: String, $asOf: DateTime) {
  aggregatedDatapoint(
    locationId: $locationId
    windowKind: $windowKind
    windowStart: $windowStart
    windowEnd: $windowEnd
    schemaVersion: $schemaVersion
    asOf: $asOf
  ) {
    id
    locationId
    windowKind
    windowStart
    windowEnd
    schemaVersion
    computedAt
    onDemand
    reportCount
    dataQualityScore
    contributingReportIds
    oldestSourceAt
    newestSourceAt
    data
  }
}
    `) as unknown as TypedDocumentString<ClearGetDatapointsQuery, ClearGetDatapointsQueryVariables>;
export const ClearGetEventDocument = new TypedDocumentString(`
    query ClearGetEvent($id: String!) {
  event(id: $id) {
    id
    severity
    types
    title
    description
    firstSignalCreatedAt
    lastSignalCreatedAt
    startedAt
    casualties
    populationAffected
    populationDisplaced
    rank
    isDummy
    originLocation {
      id
      name
      level
    }
    destinationLocation {
      id
      name
      level
    }
    generalLocation {
      id
      name
      level
    }
    alerts {
      id
      status
    }
    signals {
      id
      publishedAt
      source {
        name
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearGetEventQuery, ClearGetEventQueryVariables>;
export const ClearGetSignalDocument = new TypedDocumentString(`
    query ClearGetSignal($id: String!) {
  signal(id: $id) {
    id
    status
    publishedAt
    collectedAt
    processedAt
    severity
    casualties
    url
    externalId
    isDummy
    title
    description
    source {
      name
      type
      reliability
    }
    originLocation {
      id
      name
      level
    }
    destinationLocation {
      id
      name
      level
    }
    generalLocation {
      id
      name
      level
    }
    events {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<ClearGetSignalQuery, ClearGetSignalQueryVariables>;
export const ClearHeartbeatTaskDocument = new TypedDocumentString(`
    mutation ClearHeartbeatTask($id: String!, $leaseToken: String!) {
  heartbeatTask(id: $id, leaseToken: $leaseToken) {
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
    `) as unknown as TypedDocumentString<ClearHeartbeatTaskMutation, ClearHeartbeatTaskMutationVariables>;
export const ClearListAlertsDocument = new TypedDocumentString(`
    query ClearListAlerts($input: AlertsPageInput) {
  alertsPage(input: $input) {
    totalCount
    hasMore
    items {
      id
      status
      createdAt
      event {
        id
        severity
        types
        title
        description
        firstSignalCreatedAt
        originLocation {
          id
          name
          level
        }
        destinationLocation {
          id
          name
          level
        }
        generalLocation {
          id
          name
          level
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearListAlertsQuery, ClearListAlertsQueryVariables>;
export const ClearListEventsDocument = new TypedDocumentString(`
    query ClearListEvents($input: EventsPageInput) {
  eventsPage(input: $input) {
    totalCount
    hasMore
    items {
      id
      severity
      types
      title
      description
      firstSignalCreatedAt
      lastSignalCreatedAt
      startedAt
      originLocation {
        id
        name
        level
      }
      destinationLocation {
        id
        name
        level
      }
      generalLocation {
        id
        name
        level
      }
      signals {
        id
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearListEventsQuery, ClearListEventsQueryVariables>;
export const ClearListFeedbackDocument = new TypedDocumentString(`
    query ClearListFeedback($input: FeedbacksPageInput) {
  feedbacks(input: $input) {
    totalCount
    hasMore
    items {
      id
      createdAt
      rating
      text
      targetType
      targetId
      user {
        id
        name
      }
      event {
        title
      }
      signal {
        title
      }
      crisis {
        title
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearListFeedbackQuery, ClearListFeedbackQueryVariables>;
export const ClearListFiguresDocument = new TypedDocumentString(`
    query ClearListFigures($reportId: String, $locationIds: [String!], $eventTypes: [String!], $needSectors: [String!], $kinds: [String!], $timeRangeStart: DateTime, $timeRangeEnd: DateTime, $first: Int, $after: String) {
  reportFigures(
    reportId: $reportId
    locationIds: $locationIds
    eventTypes: $eventTypes
    needSectors: $needSectors
    kinds: $kinds
    timeRangeStart: $timeRangeStart
    timeRangeEnd: $timeRangeEnd
    first: $first
    after: $after
  ) {
    id
    reportId
    reportTitle
    sourceUrl
    pageNumber
    kind
    isFullPage
    s3Key
    locationIds
    eventTypes
    needSectors
    timeRangeStart
    timeRangeEnd
    title
    description
    transcription
  }
}
    `) as unknown as TypedDocumentString<ClearListFiguresQuery, ClearListFiguresQueryVariables>;
export const ClearListSignalsDocument = new TypedDocumentString(`
    query ClearListSignals($input: SignalsPageInput) {
  signalsPage(input: $input) {
    totalCount
    hasMore
    items {
      id
      publishedAt
      severity
      url
      title
      description
      source {
        name
      }
      originLocation {
        id
        name
        level
      }
      destinationLocation {
        id
        name
        level
      }
      generalLocation {
        id
        name
        level
      }
    }
  }
}
    `) as unknown as TypedDocumentString<ClearListSignalsQuery, ClearListSignalsQueryVariables>;
export const ClearRejectedCaseUrlsDocument = new TypedDocumentString(`
    query ClearRejectedCaseUrls($eventId: String!) {
  rejectedCaseUrls(eventId: $eventId)
}
    `) as unknown as TypedDocumentString<ClearRejectedCaseUrlsQuery, ClearRejectedCaseUrlsQueryVariables>;
export const ClearSearchKnowledgeBaseDocument = new TypedDocumentString(`
    query ClearSearchKnowledgeBase($query: String!, $filters: KnowledgebaseFilters, $limit: Int) {
  searchKnowledgebase(query: $query, filters: $filters, limit: $limit) {
    id
    reportId
    reportTitle
    sourceUrl
    publishedAt
    pageStart
    pageEnd
    score
    locationIds
    eventTypes
    needSectors
    figureKind
    chunkText
  }
}
    `) as unknown as TypedDocumentString<ClearSearchKnowledgeBaseQuery, ClearSearchKnowledgeBaseQueryVariables>;
export const ClearGetSituationAnalysisDocument = new TypedDocumentString(`
    query ClearGetSituationAnalysis($countryLocationId: String!, $year: Int, $windowKind: String, $windowStart: DateTime, $schemaVersion: String) {
  situationAnalysis(
    countryLocationId: $countryLocationId
    year: $year
    windowKind: $windowKind
    windowStart: $windowStart
    schemaVersion: $schemaVersion
  ) {
    ...SituationAnalysisFields
  }
}
    fragment SituationAnalysisFields on SituationAnalysis {
  id
  countryLocationId
  windowKind
  windowStart
  windowEnd
  schemaVersion
  generatedAt
  generatedByModel
  sourceReportIds
  data
}`) as unknown as TypedDocumentString<ClearGetSituationAnalysisQuery, ClearGetSituationAnalysisQueryVariables>;
export const ClearSituationAnalysisHistoryDocument = new TypedDocumentString(`
    query ClearSituationAnalysisHistory($countryLocationId: String!, $limit: Int, $schemaVersion: String) {
  situationAnalysesForCountry(
    countryLocationId: $countryLocationId
    limit: $limit
    schemaVersion: $schemaVersion
  ) {
    ...SituationAnalysisFields
  }
}
    fragment SituationAnalysisFields on SituationAnalysis {
  id
  countryLocationId
  windowKind
  windowStart
  windowEnd
  schemaVersion
  generatedAt
  generatedByModel
  sourceReportIds
  data
}`) as unknown as TypedDocumentString<ClearSituationAnalysisHistoryQuery, ClearSituationAnalysisHistoryQueryVariables>;
export const ClearWhoamiDocument = new TypedDocumentString(`
    query ClearWhoami {
  me {
    id
    name
    role
    language
    isActive
    defaultTeam {
      id
      name
    }
  }
  myTeams {
    id
    name
    slug
    locations {
      id
      name
      level
    }
  }
}
    `) as unknown as TypedDocumentString<ClearWhoamiQuery, ClearWhoamiQueryVariables>;