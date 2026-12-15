import { createMiddleware } from "@tanstack/react-start";
import { db } from "#/db";
import { TxnSchema } from "#/integrations/zod/txn.schema";
import { getLoggedInUser } from "./functions/auth.fn";
import { isMemberActive } from "./functions/users.fn";

export const baseMiddleware = createMiddleware().server(async ({ next }) => {
	const { userId, role } = await getLoggedInUser();
	return next({ context: { db, userId, isAdmin: role === "ADMIN" } });
});

export const assertAuthMiddleware = createMiddleware()
	.middleware([baseMiddleware])
	.server(async ({ next, context }) => {
		if (!context.userId) throw new Error("You are not authenticated");
		return next({
			context: { ...context, userId: context.userId, isAdmin: context.isAdmin },
		});
	});

export const assertAdminMiddleware = createMiddleware()
	.middleware([assertAuthMiddleware])
	.server(async ({ next, context }) => {
		if (!context.isAdmin) throw new Error("Not Admin");
		return next({ context });
	});

export const assertActiveMemberMiddleware = createMiddleware({
	type: "function",
})
	.middleware([assertAuthMiddleware])
	.validator(TxnSchema.pick({ committee: true }))
	.server(async ({ next, context, data }) => {
		const member = await isMemberActive({ data });
		if (!member?.isActive) throw new Error("Not Active Committee Member");
		return next({ context });
	});

export const withMetaLogger = (url: string) =>
	createMiddleware({
		type: "function",
	})
		.client(async ({ next, method }) => {
			// Safely allow the client-side execution to proceed without logging
			if (process.env.NODE_ENV?.includes("prod"))
				return await next({ sendContext: { method, url } });
			console.log(`[CLIENT] Calling ${method} ${url}`);
			return await next({ sendContext: { method, url } });
		})
		.server(async ({ next, data, context }) => {
			if (process.env.NODE_ENV?.includes("prod")) return await next();

			try {
				const startTime = Date.now();

				console.log(
					`[SERVER] Calling ${context.method} ${context.url} ${data ? `with Arguments: ${JSON.stringify(data)}` : ""}`,
				);

				const result = await next();

				const duration = Date.now() - startTime;

				console.log(
					`[SERVER] Finished ${context.method} ${context.url} in ${duration}ms`,
				);

				return result;
			} catch (error) {
				console.warn(
					`[SERVER] Error ${context.method} ${context.url} ${JSON.stringify(error, null, 4)}`,
				);
				throw error;
			}
		});
