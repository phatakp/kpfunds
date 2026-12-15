import { ChartAreaIcon, CheckSquareIcon, HomeIcon } from "lucide-react";
import { useIsMember } from "#/client/actions/users.actions";
import { COMMITTEE } from "#/lib/constants";
import { cn, getLinks } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { ThemeSwitch } from "../ui/theme-switch";
import { NavLink } from "./link";

export function Navbar() {
	const { config } = Route.useRouteContext();
	const { data: culturalActive } = useIsMember(COMMITTEE.CULTURAL);
	const { data: templeActive } = useIsMember(COMMITTEE.TEMPLE);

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
				"sticky inset-x-0 top-0 z-99 px-4 items-center flex transition-colors duration-400 ease-in-out h-16",
				"bg-background/80",
			)}
		>
			<nav className="flex items-center justify-between container w-full h-full py-4 md:py-2">
				{/* <Link to={"/"} className="h-full relative ">
					KP
				</Link> */}

				<div className="flex items-center justify-center gap-6 md:gap-8 text-primary-foreground flex-1">
					<NavLink
						href="/"
						title="Home"
						icon={<HomeIcon className="text-muted-foreground" />}
					/>

					<NavLink
						href={`/cultural/${config.activeYear}`}
						title="Cultural"
						partial="/cultural/"
						icon={<CheckSquareIcon className="text-muted-foreground" />}
						isDropdown={culturalLinks.length > 1}
						dropdownLinks={culturalLinks}
					/>

					<NavLink
						href={`/temple/${config.activeYear}`}
						title="Temple"
						partial="/temple/"
						icon={<ChartAreaIcon className="text-muted-foreground" />}
						isDropdown={templeLinks.length > 1}
						dropdownLinks={templeLinks}
					/>

					<ThemeSwitch />
				</div>
			</nav>
		</header>
	);
}
