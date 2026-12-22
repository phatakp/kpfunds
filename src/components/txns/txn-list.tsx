import { useSelector } from "@tanstack/react-form";
import { FunnelIcon, FunnelXIcon } from "lucide-react";
import { useState } from "react";
import { useGetTransactions } from "#/client/actions/txn.actions";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { Amount } from "@/components/shared/amount";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useTypedAppFormContext } from "@/components/ui/form/hooks";
import { useTxnFilterFormContext } from "./filters/txn-filter-context";
import { TxnFilters } from "./filters/txn-filters";
import { ListColumn } from "./list-column";
import { TxnForm } from "./txn-form";
import { TxnFormProvider } from "./txn-form/txn-form-context";
import { TxnItemLoader } from "./txn-item-loader";
import { TxnListItem } from "./txn-list-item";

export function TxnList() {
	const { auth } = Route.useRouteContext();
	const [show, setShow] = useState(true);
	const options = useTxnFilterFormContext();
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
				<ListColumn size="sm" className="col-span-2">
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
				</ListColumn>
				<ListColumn size="sm" className="col-span-10 grid gap-1">
					Transaction Details
					<span className="text-xs text-muted">Click on row to edit</span>
				</ListColumn>

				<ListColumn size="md" className="">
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
				</ListColumn>
				<ListColumn size="md" className="col-span-8 flex flex-col gap-1">
					<span>Transaction Details</span>
					<span className="text-xs text-muted">Click on row to edit</span>
				</ListColumn>
				<ListColumn size="md" className="col-span-3 justify-end pr-4">
					Amount
				</ListColumn>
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
									<TxnFormProvider
										committee={txn.committee}
										year={txn.year}
										type={txn.txnType}
										txn={txn}
										userId={auth.userId as string}
									>
										<TxnForm
											committee={txn.committee}
											year={txn.year}
											type={txn.txnType}
											txn={txn}
										/>
									</TxnFormProvider>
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
