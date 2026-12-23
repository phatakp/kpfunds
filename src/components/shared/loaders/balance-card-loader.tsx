import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";

export function BalanceCardLoader() {
	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle>
					<Skeleton className="h-12 w-50" />
				</CardTitle>
				<CardDescription>
					<Skeleton className="h-15 w-30" />
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="flex flex-col w-full gap-4">
					{Array.from({ length: 5 }, (_, i) => i).map((i) => (
						<div key={i} className="flex items-center justify-between">
							<Skeleton className="h-10 w-50" />
							<Skeleton className="h-10 w-25" />
						</div>
					))}
				</div>
			</CardContent>
		</Card>
	);
}
