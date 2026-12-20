import { cn } from "#/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function TxnItemLoader() {
	return (
		<div className="flex flex-col w-full gap-4">
			{Array.from({ length: 10 }, (_, i) => i).map((i) => (
				<div
					key={i}
					className={cn(
						"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 justify-start w-full text-left shadow-sm",
						i % 2 === 0 && "bg-input/50",
					)}
				>
					<Skeleton className="size-9 col-span-2 md:col-span-1 rounded-full" />
					<div className="col-span-9 grid truncate gap-1 md:hidden">
						<Skeleton className="h-6 w-24" />
						<Skeleton className="h-10 w-50" />
						<Skeleton className="h-6 w-40" />
						<Skeleton className="h-10 w-30" />
					</div>
					<div className="col-span-8 md:grid truncate gap-1 hidden">
						<Skeleton className="h-6 w-24" />
						<Skeleton className="h-10 w-50" />
						<Skeleton className="h-6 w-40" />
					</div>
					<div className="col-span-3 md:grid truncate gap-1 hidden justify-end">
						<Skeleton className="h-10 w-50" />
					</div>
				</div>
			))}
		</div>
	);
}
