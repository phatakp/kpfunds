import type { ReactNode } from "react";
import { cn } from "#/lib/utils";

type Props = {
	size: "sm" | "md";
	children: ReactNode;
	className?: string;
};
export function TxnListColumn({ size, children, className }: Props) {
	if (size === "sm")
		return <div className={cn(className, "md:hidden")}>{children}</div>;
	return <div className={cn(className, "hidden md:flex")}>{children}</div>;
}
