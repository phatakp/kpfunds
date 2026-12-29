import { Accordion } from "@animate-ui/react/primitives/radix-ui";
import { useState } from "react";
import { useGetAvailableItems } from "#/client/actions/txn.actions";
import { COMMITTEE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import { Amount } from "@/components/shared/amount";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TxnItemLoader } from "../shared/loaders/txn-item-loader";
import { Button } from "../ui/button";
import { ItemSearchInput } from "./filters/item-search-input";
import { ItemListRow } from "./item-list-row";

type Props = {
	committee: Committee;
	year: number;
};
export function ItemList({ committee, year }: Props) {
	const { config } = Route.useRouteContext();
	const [page, setPage] = useState(1);
	const [selected, setSelected] = useState<string>("");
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
		<div className="flex flex-col gap-4">
			<ItemSearchInput query={query} setQuery={setQuery} />

			<Card className="flex flex-col w-full p-0">
				<CardHeader className="grid grid-cols-12 gap-1 items-center bg-primary text-primary-foreground p-4 pb-2 font-semibold rounded-t-lg">
					<div className="col-span-9 grid gap-1">
						Donation Item Details
						<span className="text-xs text-muted">
							Click on cart icon to add to cart
						</span>
					</div>
					<div className="col-span-3 justify-end pr-4 text-right">Amount</div>
				</CardHeader>

				<CardContent className="p-0 rounded-b-xl -mt-4">
					{isLoading ? (
						<TxnItemLoader />
					) : (
						<>
							{itemPage?.items.map((item, i) => (
								<div
									key={item.id}
									className={cn("relative", "w-full shadow-sm rounded-none")}
								>
									<Accordion.Root
										type="single"
										collapsible
										value={selected}
										onValueChange={() =>
											setSelected((v) => (v === item.id ? "" : item.id))
										}
									>
										<Accordion.Item value={item.id}>
											<Accordion.Trigger asChild>
												<Button
													variant={i % 2 === 0 ? "outline" : "ghost"}
													size={"icon"}
													className={cn(
														"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 h-auto justify-start w-full text-left shadow-sm rounded-none",
													)}
												>
													<ItemListRow
														item={item}
														isActive={config.isAnnadaanActive}
													/>
												</Button>
											</Accordion.Trigger>
											<Accordion.Content className="w-full bg-popover py-4 rounded-sm border">
												<div className="flex flex-col gap-4 w-full">
													{item.bookings?.length === 0 && (
														<span className="font-semibold px-4">
															"No Bookings yet!"
														</span>
													)}
													{item.bookings?.length > 0 && (
														<div className="-mt-4 grid grid-cols-12 gap-1 items-center bg-secondary text-secondary-foreground px-4 py-2">
															<div
																className={cn(
																	"col-span-8",
																	committee === COMMITTEE.CULTURAL &&
																		"col-span-6",
																)}
															>
																Donor
															</div>
															{committee === COMMITTEE.CULTURAL && (
																<div className="col-span-2 justify-end text-right">
																	Qty
																</div>
															)}
															<div className="col-span-4 justify-end text-right">
																Amount
															</div>
														</div>
													)}
													{item.bookings?.map((b) => (
														<div
															key={b.id}
															className="grid grid-cols-12 gap-1 items-center px-4 py-1 border-b"
														>
															<div
																className={cn(
																	"col-span-8 text-sm",
																	committee === COMMITTEE.CULTURAL &&
																		"col-span-6",
																)}
															>
																{b.donation.residentId}
															</div>
															{committee === COMMITTEE.CULTURAL && (
																<div className="col-span-2 justify-end text-right">
																	{normalizeMoney(b.quantity)}
																</div>
															)}
															<div className="flex col-span-4 justify-end text-right w-full">
																<Amount
																	amount={normalizeMoney(b.amountPaise)}
																	className="text-base"
																/>
															</div>
														</div>
													))}
												</div>
											</Accordion.Content>
										</Accordion.Item>
									</Accordion.Root>
								</div>
							))}

							<PaginationBar
								meta={meta}
								setPage={setPage}
								nextPage={nextPage}
								prevPage={prevPage}
							/>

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
		</div>
	);
}
