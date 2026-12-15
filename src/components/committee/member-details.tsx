import { Amount } from "#/components/shared/amount";
import { Badge } from "#/components/ui/badge";
import { normalizeMoney } from "#/lib/utils";
import type { UserBalance } from "#/types/txns";

type Props = {
	user: {
		userId: string;
		name?: string;
		flat?: string;
		items?: UserBalance[];
		total: number;
	};
	year: number;
};

export function MemberDetails({ user, year }: Props) {
	const currYear = user.items
		?.filter((t) => t.year === year)
		.sort((a, b) => (a.txnType > b.txnType ? 1 : -1));
	const otherYear = user.items?.filter((t) => t.year !== year);
	const currYearBalance = currYear?.reduce((acc, b) => acc + b.totalBalance, 0);

	const total = user.items?.reduce((acc, b) => acc + b.totalBalance, 0);
	const grouped = Object.groupBy(otherYear ?? [], (t) => t.year);
	const otherYearBalance = Object.entries(grouped)
		.map(([key, items]) => ({
			year: key,
			totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
		}))
		.filter((t) => t.totalBalance !== 0);

	return (
		<div className="flex flex-col gap-4">
			<div className="flex items-center gap-4">
				<span>{user.name}</span>
				<Badge>{user.flat}</Badge>
			</div>

			<div className="flex flex-col gap-2">
				{currYear?.map((t) => (
					<div
						className="flex items-center justify-between px-4"
						key={`${t.txnType}-${t.donationType}`}
					>
						<span className="text-sm capitalize ">{`${t.donationType ?? t.committee} ${t.txnType}s`}</span>
						<Amount
							amount={normalizeMoney(t.totalBalance)}
							className="text-base"
							iconClass="size-3"
						/>
					</div>
				))}

				<div className="flex items-center justify-between bg-muted px-4 py-2">
					<span className="text-sm text-muted-foreground capitalize">
						{`${year} Balance`}
					</span>
					<Amount
						amount={normalizeMoney(currYearBalance ?? 0)}
						className="text-base text-muted-foreground"
						iconClass="text-muted-foreground size-3"
					/>
				</div>

				{otherYearBalance.map((t) => (
					<div
						className="flex items-center justify-between px-4"
						key={`${t.year}`}
					>
						<span className="text-sm capitalize">{`${t.year} Balance`}</span>
						<Amount
							amount={normalizeMoney(t.totalBalance)}
							className="text-base"
							iconClass="size-3"
						/>
					</div>
				))}

				<div className="flex items-center justify-between bg-primary px-4 py-2">
					<span className="font-bold text-primary-foreground capitalize">
						{`Total Balance`}
					</span>
					<Amount
						amount={normalizeMoney(total ?? 0)}
						className="text-lg text-primary-foreground"
						iconClass="text-muted size-3"
					/>
				</div>
			</div>
		</div>
	);
}
