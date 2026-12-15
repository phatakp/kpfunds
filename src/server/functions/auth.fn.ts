import { auth } from "@clerk/tanstack-react-start/server";
import { createServerFn } from "@tanstack/react-start";

export const getLoggedInUser = createServerFn({ method: "GET" }).handler(
	async () => {
		// let user: User | undefined;
		try {
			const { userId, sessionClaims } = await auth();
			if (!userId) throw Error("Not authenticated");
			// console.log(await getToken());

			return {
				userId,
				role: sessionClaims.metadata?.role,
				firstName: sessionClaims?.firstName,
				lastName: sessionClaims?.lastName,
				imageUrl: sessionClaims?.imageUrl,
			};
		} catch (_) {
			return {
				userId: undefined,
				role: undefined,
				firstName: undefined,
				lastName: undefined,
				imageUrl: undefined,
			};
		}
	},
);
