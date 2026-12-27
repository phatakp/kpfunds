import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link, useLocation } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { FingerprintIcon, UserKeyIcon } from "lucide-react";
import { useIsMember } from "#/client/actions/users.actions";
import { COMMITTEE } from "#/lib/constants";
import { cn, getLinks } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { NavLink } from "./link";

export function Navbar() {
	const location = useLocation();
	const { config, auth } = Route.useRouteContext();
	const { data: culturalActive, isLoading: loading1 } = useIsMember(
		COMMITTEE.CULTURAL,
	);
	const { data: templeActive, isLoading: loading2 } = useIsMember(
		COMMITTEE.TEMPLE,
	);
	const isAdmin = auth?.role === "ADMIN";
	const isLoading = loading1 || loading2;

	const culturalLinks = getLinks(
		COMMITTEE.CULTURAL,
		config.activeYear,
		!!culturalActive,
	);
	const templeLinks = getLinks(
		COMMITTEE.TEMPLE,
		config.activeYear,
		!!templeActive,
	);

	return (
		<header
			className={cn(
				"sticky inset-x-0 top-0 z-99 px-4 items-center flex transition-colors duration-400 ease-in-out",
				"mb-0 motion-safe:supports-[animation-timeline:scroll()]:scroll-bg-fade",
			)}
		>
			<nav className="flex items-center justify-between container w-full h-full py-4">
				{/* <Link to={"/"} className="h-full relative ">
					KP
				</Link> */}

				<div className="flex items-center gap-4 md:gap-8 text-primary-foreground flex-1">
					<NavLink
						href="/"
						title="Home"
						icon={
							<Image src={"/home.png"} width={24} height={24} alt="logo-1" />
						}
					/>

					<NavLink
						href={`/cultural/${config.activeYear}`}
						title="Cultural"
						partial="/cultural/"
						icon={
							<Image src={"/hindu.png"} width={36} height={36} alt="logo-3" />
						}
						isDropdown={culturalLinks.length > 1}
						dropdownLinks={culturalLinks}
						isLoading={isLoading}
					/>

					<NavLink
						href={`/temple/${config.activeYear}`}
						title="Temple"
						partial="/temple/"
						icon={
							<Image src={"/temple.png"} width={36} height={36} alt="logo-2" />
						}
						isDropdown={templeLinks.length > 1}
						dropdownLinks={templeLinks}
						isLoading={isLoading}
					/>
					<div className="flex items-center justify-end gap-4 md:gap-6 text-primary-foreground w-full">
						<ThemeSwitch />

						<Show when={"signed-in"}>
							{isLoading ? (
								<Skeleton className="size-10 rounded-full" />
							) : (
								<UserButton
									appearance={{
										elements: {
											userButtonPopoverActionButton:
												"bg-primary text-primary-foreground",
											userButtonPopoverCard: "bg-card",
											userButtonPopoverMain: "bg-card text-card-foreground",
										},
									}}
								>
									<UserButton.MenuItems>
										{isAdmin && (
											<UserButton.Link
												label="Admin"
												labelIcon={<UserKeyIcon />}
												href="/admin"
											/>
										)}
										<UserButton.Action label="signOut" />
									</UserButton.MenuItems>
								</UserButton>
							)}
						</Show>

						<Show when={"signed-out"}>
							{!location.pathname.endsWith("annadaan") &&
								!location.pathname.endsWith("items") && (
									<div className="flex items-center gap-4">
										<Link
											to="/sign-in/$"
											className={cn(buttonVariants({ size: "icon" }))}
										>
											<FingerprintIcon className="size-6" />
										</Link>
									</div>
								)}
						</Show>
					</div>
				</div>
			</nav>
		</header>
	);
}
