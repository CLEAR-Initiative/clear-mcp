import { listFeedbackTool } from "./tools/list-feedback.js";
import type { ToolDefinition } from "./tools/types.js";

/**
 * The Feedback tools: reads of what users told CLEAR about its output.
 * Registered by the MCP server only when `CLEAR_MCP_FEEDBACK=1`, and never
 * part of the Curated set or the Tool library — clear-api serves feedback
 * only to an `admin` Caller whose key holds `feedback:read`, so a normal
 * Consumer would only ever see FORBIDDEN. Read-only, like every Curated tool
 * (ADR-0002).
 */
export const feedbackTools: ToolDefinition[] = [listFeedbackTool];
