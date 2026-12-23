import { Card, CardHeader, CardTitle } from "#/components/ui/card";
import { Skeleton } from "#/components/ui/skeleton";
import { cn } from "#/lib/utils";
import { Background } from "../background";
import { TxnItemLoader } from "./txn-item-loader";

export function TxnPageLoader() {
	return (
		<Background className="items-start w-full">
			<div className="flex flex-col gap-6">
				<div className="flex flex-col items-center justify-center md:flex-row md:justify-start gap-4 md:gap-8 px-4">
					<Skeleton className="h-12 w-50" />
					<Skeleton className="h-9 md:w-9 w-full rounded-full" />
				</div>

				<div className="px-4">
					<Skeleton className="w-full h-40" />
				</div>

				<Card className="flex flex-col w-full bg-background">
					<CardHeader>
						<CardTitle>
							<Skeleton className={cn("w-50 h-9")} />
						</CardTitle>
					</CardHeader>

					<TxnItemLoader />
				</Card>
			</div>
		</Background>
	);
}
