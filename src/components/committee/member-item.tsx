import { ChevronRightIcon } from "lucide-react";
import { cn } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import type { UserBalance } from "#/types/txns";
import { Badge } from "@/components/ui/badge";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemMedia,
	ItemTitle,
} from "@/components/ui/item";
import { Amount } from "../shared/amount";
import { Modal } from "../ui/modal";
import { MemberDetails } from "./member-details";

type Props = {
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
};

export function MemberItem({ user, isMember, committee, year }: Props) {
	if (isMember)
		return (
			<Modal
				headerClass={cn(
					"bg-linear-to-br from-primary via-primary/60 to-primary/30 p-4 text-primary-foreground rounded-t-lg text-xl",
				)}
				closeBtnClass="text-primary-foreground hover:text-accent"
				btnClass={"w-full"}
				title={`${committee} Balance Summary`}
				content={<MemberDetails user={user} year={year} />}
			>
				<Item variant={"muted"} size="sm" className="w-full">
					<ItemMedia>
						<Badge>{user.flat}</Badge>
					</ItemMedia>
					<ItemContent>
						<ItemTitle>{user.name}</ItemTitle>
					</ItemContent>
					<ItemActions>
						<Amount
							amount={user.total}
							className="text-base"
							decimalClass="text-xs"
							shorten
						/>
						<ChevronRightIcon className="text-muted-foreground size-3.5" />
					</ItemActions>
				</Item>
			</Modal>
		);
	return (
		<Item variant={"outline"} size="sm" className="w-full">
			<ItemMedia>
				<Badge>{user.flat}</Badge>
			</ItemMedia>
			<ItemContent>
				<ItemTitle>{user.name}</ItemTitle>
			</ItemContent>
		</Item>
	);
}
