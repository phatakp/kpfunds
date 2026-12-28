import { ChevronRightIcon } from "lucide-react";
import type { Committee } from "#/types/enums";
import type { Balance } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { MemberDetails } from "./member-details";

type Props = {
	idx: number;
	bal: {
		userId: string;
		name: string;
		flat: string;
		balances: Balance[];
		total: number;
	};
	isMember: boolean;
	committee: Committee;
	year: number;
	asOfDate?: string;
};

export function MemberItem({
	idx,
	bal,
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
						bal={bal}
						committee={committee}
						year={year}
						asOfDate={asOfDate}
					/>
				}
				modalContentClass="px-0 w-full max-w-full"
			>
				<div className="flex items-center gap-4">
					<Badge>{bal.flat}</Badge>
					<span>{bal.name}</span>
				</div>
				<div className="flex items-center gap-2">
					<Amount amount={bal.total} className="text-base" />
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
				<Badge>{bal.flat}</Badge>
			</ItemMedia>
			<ItemContent>
				<ItemTitle>{bal.name}</ItemTitle>
			</ItemContent>
		</Item>
	);
}
