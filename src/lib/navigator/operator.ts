import { z } from "zod";

import type { Session } from "./engine";

/**
 * Signed-in operators (stage 5). Browser-safe: types, the request schema and the role-to-permission map.
 * A membership is created once on the server and never changes, so an account cannot move to another tenant.
 */
export type NavigatorRole = "operator" | "helpdesk";
export const NAVIGATOR_TENANTS = ["TENANT-DEMO-A", "TENANT-DEMO-B"] as const;
export type NavigatorTenant = (typeof NAVIGATOR_TENANTS)[number];
/** `code` is a short anonymous label derived from the account; it is what other operators see in the log. */
export type Membership = { tenant: NavigatorTenant; role: NavigatorRole; code: string };

export const roleLabels: Record<NavigatorRole, string> = { operator: "Operator", helpdesk: "Help-desk viewer (no service access)" };
const ROLE_PERMISSIONS: Record<NavigatorRole, readonly string[]> = {
  operator: ["service:read", "nav:service_overview", "nav:help_centre", "audit:read"],
  helpdesk: ["nav:help_centre"],
};

/** Builds the engine session from a stored membership. Nothing typed by the user can reach this function. */
export const sessionForMembership = (membership: Membership): Session => ({
  id: `${membership.role}:${membership.code}`,
  label: `${roleLabels[membership.role]} · ${membership.tenant}`,
  tenant: membership.tenant,
  permissions: ROLE_PERMISSIONS[membership.role],
});

export const joinSchema = z.object({ tenant: z.enum(NAVIGATOR_TENANTS), role: z.enum(["operator", "helpdesk"]) });
export const operatorAskSchema = z.object({
  question: z.string().trim().min(1).max(300),
  apiAvailable: z.boolean(),
  router: z.enum(["rules", "model"]),
  needsChoice: z.boolean().optional(),
  previousReference: z.string().regex(/^SVC-DEMO-\d{1,6}$/i).optional(),
  requestId: z.string().regex(/^REQ-DEMO-\d{3,6}$/),
  /** Set on a retry of a failed lookup: the original request's ID. */
  retryOf: z.string().regex(/^REQ-DEMO-\d{3,6}$/).optional(),
});
export type OperatorAsk = z.infer<typeof operatorAskSchema>;
