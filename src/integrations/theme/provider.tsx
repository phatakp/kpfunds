import { useRouter } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState } from "react";
import { setThemeServerFn, type Theme } from ".";

type ResolvedTheme = "light" | "dark";

type ThemeContextValue = {
	theme: Theme;
	resolvedTheme: ResolvedTheme;
	setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
	children,
	defaultTheme = "dark",
}: {
	children: React.ReactNode;
	defaultTheme?: Theme;
}) {
	const router = useRouter();
	const [theme, setThemeState] = useState<Theme>(defaultTheme);
	const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(
		defaultTheme === "dark" ? "dark" : "light",
	);

	useEffect(() => {
		const root = document.documentElement;
		const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

		const applyTheme = () => {
			const active: ResolvedTheme =
				theme === "dark" ? (mediaQuery.matches ? "dark" : "light") : theme;

			root.classList.remove("light", "dark");
			root.classList.add(active);
			root.style.colorScheme = active;
			setResolvedTheme(active);
		};

		applyTheme();
		mediaQuery.addEventListener("change", applyTheme);
		return () => mediaQuery.removeEventListener("change", applyTheme);
	}, [theme]);

	const setTheme = (newTheme: Theme) => {
		setThemeState(newTheme);
		setThemeServerFn({ data: newTheme }).then(() => {
			router.invalidate();
		});
	};

	return (
		<ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
			{children}
		</ThemeContext.Provider>
	);
}

export function useTheme() {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
	return ctx;
}
