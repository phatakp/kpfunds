import { createFileRoute } from "@tanstack/react-router";
import { ThemeSwitch } from "#/components/ui/theme-switch";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<div className="p-8">
			<ThemeSwitch />
			<h1 className="text-4xl font-extrabold  title">
				Welcome to TanStack Start
			</h1>
			<p className="mt-4 text-lg">
				Edit <code>src/routes/index.tsx</code> to get started.
			</p>
		</div>
	);
}
