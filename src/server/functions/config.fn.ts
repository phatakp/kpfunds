import { createServerFn } from "@tanstack/react-start";
import { ConfigSchema } from "#/integrations/zod/config.schema";
import { assertAdminMiddleware, baseMiddleware } from "@/server/middlewares";
import { configService } from "@/server/services/config.services";

export const getConfigValues = createServerFn({ method: "GET" })
	.middleware([baseMiddleware])
	.handler(async ({ context }) => {
		try {
			return await configService.getConfigValues(context.db);
		} catch (error) {
			console.error(error);
			throw new Error("Config could not be retrieved");
		}
	});

export const updateConfigValues = createServerFn({ method: "POST" })
	.middleware([assertAdminMiddleware])
	.validator(ConfigSchema)
	.handler(async ({ context, data }) => {
		try {
			return await configService.updateConfig(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Config could not be updated");
		}
	});
