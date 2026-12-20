import { useSelector } from "@tanstack/react-form";
import { FunnelIcon, FunnelXIcon } from "lucide-react";
import { useState } from "react";
import { useGetTransactions } from "#/client/actions/txn.actions";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Amount } from "@/components/shared/amount";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useTypedAppFormContext } from "@/components/ui/form/hooks";
import { useTxnFormContext } from "./filters/txn-filter-context";
import { TxnFilters } from "./filters/txn-filters";
import { TxnForm } from "./txn-form";
import { TxnItemLoader } from "./txn-item-loader";
import { TxnListColumn } from "./txn-list-column";
import { TxnListItem } from "./txn-list-item";

export function TxnList() {
	const [show, setShow] = useState(false);
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });
	const formData = useSelector(form.store, (state) => ({ ...state.values }));

	const {
		data: txnPage = {
			items: [],
			total: 0,
			totalAmt: 0,
			page: 1,
			pageSize: 10,
			totalPages: 0,
		},
		isLoading,
	} = useGetTransactions(formData);

	const { items, ...meta } = txnPage;

	const setPage = (num: number) => form.setFieldValue("page", Math.max(1, num));
	const nextPage = () =>
		form.setFieldValue("page", Math.min(meta.totalPages, formData.page + 1));
	const prevPage = () =>
		form.setFieldValue("page", Math.max(1, formData.page - 1));

	return (
		<Card className="flex flex-col w-full p-0">
			<CardHeader className="grid grid-cols-12 gap-1 items-center bg-primary text-primary-foreground p-4 pb-2 font-semibold rounded-t-lg">
				<TxnListColumn size="sm" className="col-span-2">
					<Button
						variant={"ghost"}
						size={"icon-sm"}
						onClick={() => setShow((p) => !p)}
					>
						{show ? (
							<FunnelXIcon className=" size-4" />
						) : (
							<FunnelIcon className=" size-4" />
						)}
					</Button>
				</TxnListColumn>
				<TxnListColumn size="sm" className="col-span-10 grid gap-1">
					Transaction Details
					<span className="text-xs text-muted">Click on row to edit</span>
				</TxnListColumn>

				<TxnListColumn size="md" className="">
					<Button
						variant={"ghost"}
						size={"icon-sm"}
						onClick={() => setShow((p) => !p)}
					>
						{show ? (
							<FunnelXIcon className=" size-4" />
						) : (
							<FunnelIcon className=" size-4" />
						)}
					</Button>
				</TxnListColumn>
				<TxnListColumn size="md" className="col-span-8">
					Transaction Details
				</TxnListColumn>
				<TxnListColumn size="md" className="col-span-3 justify-end pr-4">
					Amount
				</TxnListColumn>
			</CardHeader>

			<CardContent className="p-0 rounded-b-xl -mt-4">
				{isLoading ? (
					<TxnItemLoader />
				) : (
					<>
						<TxnFilters
							className={cn(show ? "h-full opacity-100" : "h-0 opacity-0")}
						/>

						<PaginationBar
							meta={meta}
							setPage={setPage}
							nextPage={nextPage}
							prevPage={prevPage}
						/>

						{txnPage?.items.map((txn, i) => (
							<Button
								asModal
								variant={i % 2 === 0 ? "outline" : "ghost"}
								key={txn.id}
								className={cn(
									"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 h-auto justify-start w-full text-left shadow-sm rounded-none",
								)}
								modalTitle={`Update ${txn.txnType}`}
								modalContent={
									<TxnForm
										committee={txn.committee}
										year={txn.year}
										type={txn.txnType}
										txn={txn}
									/>
								}
							>
								<TxnListItem txn={txn} />
							</Button>
						))}

						{meta?.total === 0 ? (
							<div className="text-lg font-bold w-full p-4">
								No Records found
							</div>
						) : (
							<div className="flex items-center w-full justify-between bg-background p-4 border-y">
								<div className="flex-1 flex flex-col gap-1">
									<div className="font-semibold flex flex-col md:flex-row md:items-center md:gap-2">
										<span>Total Amount</span>
										<span className="text-sm text-muted-foreground">
											(with filters)
										</span>
									</div>
								</div>
								<Amount
									amount={normalizeMoney(
										meta.totalAmt,
										false,
										formData.txnType !== TXN_TYPE.DONATION,
									)}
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
