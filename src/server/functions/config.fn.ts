import { createServerFn } from "@tanstack/react-start";
import z4 from "zod/v4";
import { ConfigSchema, ResidentSchema } from "#/integrations/zod/config.schema";
import { BUILDING } from "#/lib/constants";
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

export const getFlatsForBuilding = createServerFn({ method: "GET" })
	.middleware([baseMiddleware])
	.validator(z4.union([z4.enum(Object.values(BUILDING)), z4.undefined()]))
	.handler(async ({ context, data }) => {
		try {
			return await configService.getFlatsForBuilding(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Flats could not be retrieved");
		}
	});

export const getResidentsForFlat = createServerFn({ method: "GET" })
	.middleware([baseMiddleware])
	.validator(z4.union([z4.string(), z4.undefined()]))
	.handler(async ({ context, data }) => {
		try {
			return await configService.getResidentsForFlat(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Residents could not be retrieved");
		}
	});

export const getResidentById = createServerFn({ method: "GET" })
	.middleware([baseMiddleware])
	.validator(z4.string())
	.handler(async ({ context, data }) => {
		try {
			return await configService.getResidentById(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Resident not found");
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

export const insertResident = createServerFn({ method: "POST" })
	.middleware([baseMiddleware])
	.validator(ResidentSchema.pick({ name: true, flatId: true }))
	.handler(async ({ context, data }) => {
		try {
			return await configService.insertResident(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Resident could not be inserted");
		}
	});
