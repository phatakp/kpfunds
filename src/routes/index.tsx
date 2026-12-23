import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<div className="p-8 w-full flex flex-col items-center md:justify-center md:gap-6 h-200 dark:h-50">
			<h2 className="text-6xl md:text-8xl text-center text-balance font-extrabold  title">
				Kumar Piccadilly
			</h2>
			<h3 className="text-2xl md:text-7xl text-center text-balance font-extrabold  title">
				Funds Management
			</h3>
		</div>
	);
}
