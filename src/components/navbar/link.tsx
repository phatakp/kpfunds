import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

export function NavLink({
	href,
	title,
	icon,
	partial,
	isDropdown,
	dropdownLinks,
	isLoading,
}: {
	href: string;
	title: string;
	icon: ReactNode;
	partial?: string;
	isDropdown?: boolean;
	isLoading?: boolean;
	dropdownLinks?: {
		title: string;
		href: string;
	}[];
}) {
	const location = useLocation();
	const isActive =
		location.pathname === href ||
		(partial && location.pathname.includes(partial));

	if (isLoading) return <Skeleton className="h-10 w-10 md:w-24" />;
	const btn = (
		<>
			<span
				className={cn(
					"font-semibold text-base font-sans hidden md:inline-flex text-foreground",
					!isActive && "text-muted-foreground",
				)}
			>
				{title}
			</span>
			{icon}
			<span
				className={cn(
					"bg-foreground h-1 w-full transition-all duration-1000 ease-in-out absolute -bottom-1",
					isActive
						? "opacity-100 translate-x-0"
						: "opacity-0 -translate-x-full",
				)}
			/>
		</>
	);

	if (isDropdown)
		return (
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button variant={"ghost"} className="relative">
						{btn}
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuGroup className="pt-4">
						{dropdownLinks?.map((d) => {
							return (
								<DropdownMenuItem key={d.title} asChild>
									<Link to={d.href}>{d.title}</Link>
								</DropdownMenuItem>
							);
						})}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		);

	return (
		<Link
			to={href}
			className={cn(
				buttonVariants({ variant: "ghost", size: "sm" }),
				"relative",
			)}
		>
			{btn}
		</Link>
	);
}
