import { useState } from "react";
import { useGetAvailableItems } from "#/client/actions/txn.actions";
import { cn, normalizeMoney } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import { Amount } from "@/components/shared/amount";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TxnItemLoader } from "../shared/loaders/txn-item-loader";
import { ItemSearchInput } from "./filters/item-search-input";
import { ItemListRow } from "./item-list-row";

type Props = {
	committee: Committee;
	year: number;
};
export function ItemList({ committee, year }: Props) {
	const [page, setPage] = useState(1);
	const [query, setQuery] = useState<string | undefined>(undefined);

	const {
		data: itemPage = {
			items: [],
			total: 0,
			totalAmt: 0,
			page: 1,
			pageSize: 10,
			totalPages: 0,
		},
		isLoading,
	} = useGetAvailableItems({ committee, year, page, query });

	const { items, ...meta } = itemPage;

	const nextPage = () => setPage((p) => Math.min(meta.totalPages, p + 1));
	const prevPage = () => setPage((p) => Math.max(1, p - 1));

	return (
		<Card className="flex flex-col w-full p-0">
			<CardHeader className="grid grid-cols-12 gap-1 items-center bg-primary text-primary-foreground p-4 pb-2 font-semibold rounded-t-lg">
				<div className="col-span-9 grid gap-1">
					Donation Item Details
					<span className="text-xs text-muted">
						Click on row to add to cart
					</span>
				</div>
				<div className="col-span-3 justify-end pr-4 text-right">Amount</div>
			</CardHeader>

			<CardContent className="p-0 rounded-b-xl -mt-4">
				{isLoading ? (
					<TxnItemLoader />
				) : (
					<>
						{meta.totalPages > 1 && (
							<ItemSearchInput query={query} setQuery={setQuery} />
						)}

						<PaginationBar
							meta={meta}
							setPage={setPage}
							nextPage={nextPage}
							prevPage={prevPage}
						/>

						{itemPage?.items.map((item, i) => (
							<div
								key={item.id}
								className={cn(
									"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 h-auto justify-start w-full text-left shadow-sm rounded-none",
									i % 2 === 0 ? "bg-muted" : " bg-background dark:bg-input/30",
								)}
							>
								<ItemListRow item={item} />
							</div>
						))}

						{meta?.total === 0 ? (
							<div className="text-lg font-bold w-full p-4">
								No Records found
							</div>
						) : (
							<div className="flex items-center w-full justify-between bg-background p-4 border-y">
								<div className="flex-1 flex flex-col gap-1">
									<div className="font-semibold flex flex-col md:flex-row md:items-center md:gap-2">
										<span>Required Amount</span>
										<span className="text-sm text-muted-foreground">
											(with filters)
										</span>
									</div>
								</div>
								<Amount
									amount={normalizeMoney(meta.totalAmt, false)}
									className="text-xl"
								/>
							</div>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
