import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";

export type Theme = "light" | "dark";
const COOKIE_NAME = "ui-theme";

export const getThemeServerFn = createServerFn().handler(async () => {
	return (getCookie(COOKIE_NAME) as Theme) || "dark";
});

export const setThemeServerFn = createServerFn({ method: "POST" })
	.validator((data: Theme) => data)
	.handler(async ({ data }) => {
		setCookie(COOKIE_NAME, data, {
			path: "/",
			maxAge: 60 * 60 * 24 * 365, // 1 year
			sameSite: "lax",
		});
	});
