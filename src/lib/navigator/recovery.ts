import type { Outcome } from "./engine";

/**
 * Failure recovery for service lookups. Pure and browser-safe.
 * A retry is always a new request: it gets its own request ID, passes through the same permission checks again and is logged separately.
 * Nothing here replays an earlier decision or result.
 */
export const MAX_LOOKUP_RETRIES = 3;
export const REQUEST_ID_FORMAT = /^REQ-DEMO-\d{3,6}$/;
export const LOOKUP_FAILURE_TITLE = "Service lookup temporarily unavailable";
export const LOOKUP_FAILURE_MESSAGE = "We couldn’t retrieve the service details. This says nothing about the service itself. Your original question has been saved for this conversation.";
/** Fixed wording for support; it never quotes the question, the service reference or any record value. */
export const LOOKUP_FAILURE_REASON = "Service lookup timed out: the platform API did not respond before the deadline. No service details were returned.";

/** Only a service lookup that reached the platform and got no answer can be retried. Denials and clarifications cannot. */
export const isLookupFailure = (result: Outcome) => result.state === "failure" && result.tool === "get_service_summary";

/** `attempt` 0 is the original request. `retryOf` always names the original request, however many retries follow. */
export type LookupAttempt = { requestId: string; retryOf: string | null; attempt: number };
export const firstAttempt = (requestId: string): LookupAttempt => ({ requestId, retryOf: null, attempt: 0 });
export const retriesLeft = (attempt: LookupAttempt) => Math.max(0, MAX_LOOKUP_RETRIES - attempt.attempt);

/** The next retry as a separate request, or null once the limit is reached or the ID is not new. */
export function nextRetry(previous: LookupAttempt, requestId: string): LookupAttempt | null {
  if (retriesLeft(previous) === 0 || !REQUEST_ID_FORMAT.test(requestId) || requestId === previous.requestId || requestId === previous.retryOf) return null;
  return { requestId, retryOf: previous.retryOf ?? previous.requestId, attempt: previous.attempt + 1 };
}

export type SupportDetails = { attempt: LookupAttempt; askedAs: string; router: string; occurredAt: string; stored: boolean | null };

/** Plain-text summary a user can copy to a support team. Identifiers and the failure reason only. */
export function supportSummary({ attempt, askedAs, router, occurredAt, stored }: SupportDetails): string {
  return [
    "Navigator support summary",
    `Request ID: ${attempt.requestId}`,
    ...(attempt.retryOf ? [`Original request ID: ${attempt.retryOf}`, `Attempts so far: ${attempt.attempt + 1} (1 original, ${attempt.attempt} ${attempt.attempt === 1 ? "retry" : "retries"})`] : ["Attempts so far: 1 (no retries yet)"]),
    `Failure reason: ${LOOKUP_FAILURE_REASON}`,
    "Tool: get_service_summary",
    `Router: ${router}`,
    `Asked as: ${askedAs}`,
    `Time (UTC): ${occurredAt}`,
    `Audit log entry: ${stored === null ? "not confirmed" : stored ? "stored" : "not stored"}`,
    "The question and service details are not included. Support can trace each attempt by its request ID.",
  ].join("\n");
}
