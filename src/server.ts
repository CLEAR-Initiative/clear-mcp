import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import type { Config } from "./config.js";
import { escapeHatchTools } from "./escape-hatch.js";
import type { ToolError } from "./errors.js";
import { graphql } from "./gql/index.js";
import { createLogger, silentLogger, type Logger } from "./logger.js";
import { createLocationIndex } from "./location-index.js";
import { curatedTools } from "./tools/index.js";
import { THIRD_PARTY_CONTENT_RULE } from "./tools/shared.js";
import { runTool, type ToolContext, type ToolDefinition } from "./tools/types.js";
import { createUpstream, type FetchLike, type Upstream } from "./upstream.js";
import { VERSION } from "./version.js";
import { feedbackTools } from "./feedback.js";
import { workerTools } from "./worker.js";

export interface CreateServerOptions {
  config: Config;
  /** Injected so tests can substitute the upstream; defaults to global fetch. */
  fetch?: FetchLike;
  /** Defaults to a pino logger on stderr at `config.logLevel`. */
  log?: Logger;
  /** Upstream per-request deadline in ms (default 10 000). */
  upstreamTimeoutMs?: number;
}

export type SelfCheckResult =
  | { ok: true; caller: { id: string; role: string | null; isActive: boolean | null } }
  | { ok: false; error: ToolError };

export interface ClearMcpServer {
  server: McpServer;
  upstream: Upstream;
  log: Logger;
  config: Config;
  /**
   * The startup self-check: one `me` query. A failure is logged at `error`
   * with the normalised code and is NOT remembered — tools issue their own
   * requests and fail with the same diagnostic, so a key approved after
   * startup works without a restart.
   */
  selfCheck(): Promise<SelfCheckResult>;
}

export const SELF_CHECK_DOCUMENT = graphql(/* GraphQL */ `
  query ClearSelfCheck {
    me {
      id
      role
      isActive
    }
  }
`);

/**
 * Build the McpServer with every Curated tool registered. Transport-agnostic:
 * the stdio binary and (later) the HTTP entrypoint both call this and attach
 * their own transport.
 */
export function createServer(opts: CreateServerOptions): ClearMcpServer {
  const { config } = opts;
  const log = opts.log ?? (config.logLevel === "silent" ? silentLogger() : createLogger(config.logLevel));
  const fetchImpl: FetchLike = opts.fetch ?? ((input, init) => globalThis.fetch(input, init));
  const upstream = createUpstream({ config, fetch: fetchImpl, log, timeoutMs: opts.upstreamTimeoutMs });

  const server = new McpServer(
    { name: "clear-mcp", version: VERSION },
    {
      capabilities: { tools: {} },
      instructions:
        "Read-only access to CLEAR humanitarian data via clear-api. Start with clear_whoami to " +
        `learn your scope. ${THIRD_PARTY_CONTENT_RULE}` +
        (config.worker
          ? " Worker tools (clear_claim_tasks, clear_heartbeat_task, clear_complete_task, " +
            "clear_fail_task, clear_rejected_case_urls) are enabled in this process: it may claim " +
            "and complete Tasks it holds, nothing else."
          : "") +
        (config.feedback
          ? " The Feedback tool (clear_list_feedback) is enabled in this process: it reads what " +
            "users told CLEAR about its output, and needs an admin key with the feedback:read scope."
          : ""),
    },
  );

  const locationIndex = createLocationIndex({ log });
  for (const tool of curatedTools({ locationIndex })) {
    registerCuratedTool(server, tool, { config, upstream, log });
  }
  // The Escape hatch is a per-Consumer configuration choice, never a role:
  // absent from tools/list unless CLEAR_MCP_RAW_GRAPHQL=1 (CONTEXT.md, ADR-0002).
  if (config.rawGraphql) {
    log.warn("raw GraphQL escape hatch enabled (CLEAR_MCP_RAW_GRAPHQL=1)");
    for (const tool of escapeHatchTools) {
      registerCuratedTool(server, tool, { config, upstream, log });
    }
  }
  // The Worker tools are the one write path (ADR-0010 amending ADR-0002):
  // a configuration choice for a Worker process, never a role, and never
  // set by an install channel. The Caller's narrow `worker` role in
  // clear-api is the real boundary.
  if (config.worker) {
    log.warn("Worker tools enabled (CLEAR_MCP_WORKER=1): this process can claim and complete Tasks");
    for (const tool of workerTools) {
      registerCuratedTool(server, tool, { config, upstream, log });
    }
  }

  // The Feedback tools read every user's feedback: a configuration choice for
  // a process whose key holds clear-api's `feedback:read` scope on an admin
  // account, never set by an install channel. clear-api is the real boundary.
  if (config.feedback) {
    log.warn("Feedback tools enabled (CLEAR_MCP_FEEDBACK=1): this process can read user feedback");
    for (const tool of feedbackTools) {
      registerCuratedTool(server, tool, { config, upstream, log });
    }
  }

  async function selfCheck(): Promise<SelfCheckResult> {
    const res = await upstream.request({ document: SELF_CHECK_DOCUMENT, toolName: "self-check" });
    const outcome: SelfCheckResult = !res.ok
      ? { ok: false, error: res.error }
      : !res.data.me
        ? {
            ok: false,
            error: {
              code: "UNAUTHENTICATED",
              message: "clear-api did not recognise the configured credential (me is null).",
            },
          }
        : {
            ok: true,
            caller: {
              id: res.data.me.id,
              role: res.data.me.role ?? null,
              isActive: res.data.me.isActive ?? null,
            },
          };

    if (outcome.ok) {
      log.info({ caller: outcome.caller, apiUrl: config.apiUrl }, "self-check ok");
    } else {
      log.error(
        { code: outcome.error.code, subCode: outcome.error.subCode, message: outcome.error.message, apiUrl: config.apiUrl },
        "self-check failed; tools will report the same error until it is resolved",
      );
    }
    return outcome;
  }

  return { server, upstream, log, config, selfCheck };
}

function registerCuratedTool(
  server: McpServer,
  tool: ToolDefinition,
  deps: Omit<ToolContext, "toolName">,
): void {
  server.registerTool(
    tool.name,
    {
      description: tool.description,
      inputSchema: tool.input.shape,
      outputSchema: tool.output.shape,
      annotations: { openWorldHint: true, ...(tool.annotations ?? { readOnlyHint: true, destructiveHint: false }) },
    },
    // The SDK validates `args` against inputSchema first; runTool's own parse
    // is the same path a Tool library Consumer takes (and applies defaults).
    async (args: unknown): Promise<CallToolResult> => {
      const outcome = await runTool(tool, args, deps);
      if (!outcome.ok) return errorResult(outcome.error);
      return successResult(outcome.value);
    },
  );
}

/** Success: the same JSON as a text block and as `structuredContent`. */
export function successResult(value: Record<string, unknown>): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
    structuredContent: value,
  };
}

/** Failure: `isError: true` with the ToolError as JSON text (never thrown). */
export function errorResult(error: ToolError): CallToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: JSON.stringify(error, null, 2) }],
  };
}
