import type { getMemberTotal } from "#/server/functions/txns.fn";

export type UserBalance = Awaited<ReturnType<typeof getMemberTotal>>[number];
