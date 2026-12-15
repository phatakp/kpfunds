import { createSelectSchema } from "drizzle-zod";
import z4 from "zod/v4";
import { committeeMembers, users } from "#/db/schema";
import { BUILDING } from "#/lib/constants";

export const MemberSchema = createSelectSchema(committeeMembers);
export const NewUserSchema = createSelectSchema(users)
	.pick({ id: true, email: true, imageUrl: true })
	.extend({
		firstName: z4.string({ error: "First Name required" }),
		lastName: z4.string({ error: "Last Name required" }),
		building: z4.enum(Object.values(BUILDING)),
		flat: z4.coerce.number<number>(),
	});
