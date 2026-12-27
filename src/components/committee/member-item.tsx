import { ChevronRightIcon } from "lucide-react";
import type { Committee } from "#/types/enums";
import type { UserBalance } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { MemberDetails } from "./member-details";

type Props = {
	idx: number;
	user: {
		userId: string;
		name?: string;
		flat?: string;
		items?: UserBalance[];
		total: number;
	};
	isMember: boolean;
	committee: Committee;
	year: number;
	asOfDate?: string;
};

export function MemberItem({
	idx,
	user,
	isMember,
	committee,
	year,
	asOfDate,
}: Props) {
	if (isMember)
		return (
			<Button
				variant={idx % 2 === 0 ? "outline" : "secondary"}
				asModal
				className={"w-full justify-between py-6 rounded-none"}
				modalTitle={`${committee} Balance Summary`}
				modalContent={
					<MemberDetails
						user={user}
						committee={committee}
						year={year}
						asOfDate={asOfDate}
					/>
				}
				modalContentClass="px-0 w-full max-w-full"
			>
				<div className="flex items-center gap-4">
					<Badge>{user.flat}</Badge>
					<span>{user.name}</span>
				</div>
				<div className="flex items-center gap-2">
					<Amount amount={user.total} className="text-base" />
					<ChevronRightIcon className="text-muted-foreground size-3.5" />
				</div>
			</Button>
		);
	return (
		<Item
			variant={idx % 2 === 0 ? "outline" : "muted"}
			size="sm"
			className="w-full"
		>
			<ItemMedia>
				<Badge>{user.flat}</Badge>
			</ItemMedia>
			<ItemContent>
				<ItemTitle>{user.name}</ItemTitle>
			</ItemContent>
		</Item>
	);
}
