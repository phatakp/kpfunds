import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	ScriptOnce,
	Scripts,
	useLocation,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Toaster } from "react-hot-toast";
import { PageTransition } from "#/components/animate-ui/components/page-transition";
import { Navbar } from "#/components/navbar";
import { getThemeServerFn } from "#/integrations/theme";
import { ThemeProvider } from "#/integrations/theme/provider";
import { cn } from "#/lib/utils";
import { getLoggedInUser } from "#/server/functions/auth.fn";
import { getConfigValues } from "#/server/functions/config.fn";
import ClerkProvider from "@/integrations/clerk/provider";
import TanStackQueryDevtools from "@/integrations/tanstack-query/devtools";
import appCss from "@/styles.css?url";

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "KP Funds",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	beforeLoad: async () => {
		const [theme, config, auth] = await Promise.all([
			getThemeServerFn(),
			getConfigValues(),
			getLoggedInUser(),
		]);
		return { theme, config, auth };
	},
	shellComponent: RootDocument,
});

const systemThemeScript = `
  (function() {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved = isDark ? "dark" : "light";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolved);
    root.style.colorScheme = resolved;
  })();
`;

function RootDocument({ children }: { children: React.ReactNode }) {
	const { theme } = Route.useRouteContext();
	const location = useLocation();
	const isHome = location.pathname === "/";

	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={theme === "dark" ? "dark" : "light"}
			style={{ colorScheme: theme }}
		>
			<head>
				<HeadContent />
				{<ScriptOnce>{systemThemeScript}</ScriptOnce>}
			</head>
			<body>
				<ThemeProvider defaultTheme={theme}>
					<ClerkProvider>
						<div
							className={cn(
								"relative w-full flex flex-col antialiased min-h-screen bg-repeat-none bg-cover",
								isHome ? "bg-home" : "bg-page",
							)}
						>
							<Navbar />
							<PageTransition effect="slide" className="pt-0 mt-0">
								<main className="w-full min-h-screen py-8 relative container">
									{children}
								</main>
							</PageTransition>
							<Toaster />
						</div>
						<TanStackDevtools
							config={{
								position: "bottom-right",
							}}
							plugins={[
								{
									name: "Tanstack Router",
									render: <TanStackRouterDevtoolsPanel />,
								},
								TanStackQueryDevtools,
							]}
						/>
					</ClerkProvider>
				</ThemeProvider>
				<Scripts />
			</body>
		</html>
	);
}
