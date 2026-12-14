import { redirect } from "@tanstack/react-router";

import { sessionQuery } from "@/entities/session";
import { type Session } from "@/shared/api";

import { type RouterContext } from "../routes/root-route";

interface GuardResult {
  session: Session;
}

export const requireSession = async ({
  context,
}: {
  context: RouterContext;
}): Promise<GuardResult> => {
  const session = await context.session.client.fetchQuery(sessionQuery(context.session));
  if (!session) throw redirect({ to: "/" });
  return { session };
};
