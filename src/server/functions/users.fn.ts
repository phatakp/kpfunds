import { createServerFn } from "@tanstack/react-start";
import z4 from "zod/v4";
import { MemberSchema, NewUserSchema } from "#/integrations/zod/user.schema";
import {
	assertAdminMiddleware,
	assertAuthMiddleware,
	baseMiddleware,
	withMetaLogger,
} from "@/server/middlewares";
import { userService } from "@/server/services/users.services";

export const getMe = createServerFn({
	method: "GET",
})
	.middleware([baseMiddleware, withMetaLogger("/users/me")])
	.handler(async ({ context }) => {
		if (!context.userId) return null;
		return await userService.findUserById(context.db, context.userId);
	});

export const getAllUsers = createServerFn({
	method: "GET",
})
	.middleware([assertAuthMiddleware, withMetaLogger("/users")])
	.handler(async ({ context }) => {
		return await userService.getAllUsers(context.db);
	});

export const getAllActiveMembers = createServerFn({
	method: "GET",
})
	.middleware([baseMiddleware, withMetaLogger("/members")])
	.validator(
		MemberSchema.pick({ committee: true }).extend({
			getAll: z4.boolean().optional(),
		}),
	)
	.handler(async ({ context, data }) => {
		return await userService.getAllActiveMembers(context.db, data);
	});

export const isMemberActive = createServerFn({
	method: "GET",
})
	.middleware([baseMiddleware, withMetaLogger("/members/check")])
	.validator(MemberSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		if (!context.userId) return null;
		return await userService.isMemberActive(context.db, {
			...data,
			userId: context.userId,
		});
	});

export const insertProfile = createServerFn({ method: "POST" })
	.middleware([assertAuthMiddleware])
	.validator(NewUserSchema)
	.handler(async ({ context, data }) => {
		try {
			return await userService.insertUser(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("User Profile could not be created");
		}
	});

export const insertMembership = createServerFn({ method: "POST" })
	.middleware([assertAuthMiddleware])
	.validator(MemberSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		try {
			return await userService.insertMembership(context.db, {
				...data,
				userId: context.userId,
				isActive: false,
			});
		} catch (error) {
			console.error(error);
			throw new Error("Membership could not be created");
		}
	});

export const updateMembership = createServerFn({ method: "POST" })
	.middleware([assertAdminMiddleware])
	.validator(MemberSchema.omit({ createdAt: true, updatedAt: true }))
	.handler(async ({ context, data }) => {
		try {
			return await userService.updateMembership(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Membership could not be updated");
		}
	});
