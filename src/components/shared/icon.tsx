import { PlusIcon } from "lucide-react";
import { cn } from "#/lib/utils";

type Props = {
	name?: string;
	className?: string;
};
export function Icon({ name, className }: Props) {
	if (name === "donation")
		return (
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={cn("lucide lucide-credit-card-plus preview-icon", className)}
			>
				<path d="M22 11.354V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" />
				<path d="M22 10H2" />
				<path d="M6 14h2" />
				<path d="M16 17h6" />
				<path d="M19 14v6" />
			</svg>
		);
	if (name === "expense")
		return (
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={cn(
					"lucide lucide-credit-card-minus preview-icon",
					className,
				)}
			>
				<path d="M22 13V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" />
				<path d="M22 10H2" />
				<path d="M6 14h2" />
				<path d="M16 17h6" />
			</svg>
		);
	if (name === "transfer")
		return (
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className={cn("lucide lucide-rotate-ccw-key preview-icon", className)}
			>
				<path d="M12 7v6" />
				<path d="M12 9h2" />
				<path d="M3 12a9 9 0 1 0 9-9 9.74 9.74 0 0 0-6.74 2.74L3 8" />
				<path d="M3 3v5h5" />
				<circle cx="12" cy="15" r="2" />
			</svg>
		);
	return <PlusIcon className={cn(className)} />;
}
