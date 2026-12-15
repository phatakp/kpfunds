import { Moon, Sun } from "lucide-react";
import { useTheme } from "#/integrations/theme/provider";
import { Switch } from "@/components/ui/switch";

export function ThemeSwitch() {
	const { resolvedTheme, setTheme } = useTheme();
	const isDark = resolvedTheme === "dark";

	return (
		<Switch
			aria-label="Toggle dark mode"
			checked={isDark}
			onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
		>
			<span className="relative flex size-4 items-center justify-center">
				<Sun className="size-3 rotate-0 scale-100 text-amber-700 opacity-100 transition-all duration-300 dark:-rotate-90 dark:scale-0 dark:opacity-0" />
				<Moon className="absolute size-3 rotate-90 scale-0 text-slate-900 opacity-0 transition-all duration-300 dark:rotate-0 dark:scale-100 dark:opacity-100" />
			</span>
		</Switch>
	);
}
