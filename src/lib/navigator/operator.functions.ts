import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { joinSchema, operatorAskSchema } from "./operator";
import { askAsOperator, joinOrganisation, loadMembership, readOperatorAudit } from "./operator.server";

// Every function here needs a verified sign-in. The account id comes from the verified token, never from the request body.

export const getOperatorAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => ({ membership: await loadMembership(context.supabase, context.userId) }));

export const joinNavigatorOrganisation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => joinSchema.parse(data))
  .handler(async ({ data, context }) => ({ membership: await joinOrganisation(context.supabase, context.userId, data.tenant, data.role) }));

export const askOperator = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => operatorAskSchema.parse(data))
  .handler(async ({ data, context }) => ({ reply: await askAsOperator(context.userId, data, userId => loadMembership(context.supabase, userId)) }));

export const readOperatorLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => readOperatorAudit(context.supabase, context.userId));
