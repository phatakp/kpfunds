import { Accordion } from "@animate-ui/react/primitives/radix-ui";
import { useSelector } from "@tanstack/react-form";
import type { VariantProps } from "class-variance-authority";
import {
	CopyIcon,
	EyeIcon,
	FunnelIcon,
	FunnelXIcon,
	PenIcon,
	Trash2Icon,
} from "lucide-react";
import { useState } from "react";
import { useGetTransactions } from "#/client/actions/txn.actions";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { Amount } from "@/components/shared/amount";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Button, type buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useTypedAppFormContext } from "@/components/ui/form/hooks";
import { TxnItemLoader } from "../shared/loaders/txn-item-loader";
import { ButtonGroup } from "../ui/button-group";
import { useTxnFilterFormContext } from "./filters/txn-filter-context";
import { TxnFilters } from "./filters/txn-filters";
import { ListColumn } from "./list-column";
import { TxnForm } from "./txn-form";
import { TxnFormProvider } from "./txn-form/txn-form-context";
import { TxnListItem } from "./txn-list-item";

export function TxnList() {
	const { auth } = Route.useRouteContext();
	const [show, setShow] = useState(true);
	const [open, setOpen] = useState("");
	const options = useTxnFilterFormContext();
	const form = useTypedAppFormContext({ ...options });
	const formData = useSelector(form.store, (state) => ({ ...state.values }));
	const isAdmin = auth.role === "ADMIN";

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

	const TXN_ACTIONS = [
		{ action: "view", show: true, variant: "default", icon: <EyeIcon /> },
		{ action: "copy", show: true, variant: "outline", icon: <CopyIcon /> },
		{ action: "edit", show: true, variant: "success", icon: <PenIcon /> },
		{
			action: "delete",
			show: isAdmin,
			variant: "destructive",
			icon: <Trash2Icon />,
		},
	].filter((a) => a.show);

	return (
		<Card className="flex flex-col w-full p-0">
			<CardHeader className="grid grid-cols-12 gap-1 items-center inverted text-primary-foreground p-4 pb-2 font-semibold rounded-t-lg">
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

						{txnPage?.items.map((txn, i) => (
							<div
								key={txn.id}
								className={cn("relative", "w-full shadow-sm rounded-none")}
							>
								<Accordion.Root
									type="single"
									collapsible
									value={open}
									onValueChange={() => setOpen(txn.id)}
								>
									<Accordion.Item value={txn.id}>
										<Accordion.Trigger asChild>
											<Button
												variant={i % 2 === 0 ? "outline" : "ghost"}
												size={"icon"}
												className={cn(
													"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 h-auto justify-start w-full text-left shadow-sm rounded-none",
												)}
											>
												<TxnListItem txn={txn} />
											</Button>
										</Accordion.Trigger>
										<Accordion.Content className="w-full bg-popover p-4 rounded-sm border">
											<ButtonGroup>
												{TXN_ACTIONS.map((a) => (
													<Button
														key={a.action}
														variant={
															a.variant as VariantProps<
																typeof buttonVariants
															>["variant"]
														}
														asModal
														modalTitle={`${a.action === "copy" ? "Add" : a.action} ${txn.txnType} details`}
														modalContent={
															<TxnFormProvider
																committee={txn.committee}
																year={txn.year}
																type={txn.txnType}
																userId={auth.userId as string}
																txn={txn}
																isEditing={a.action === "edit"}
															>
																<TxnForm
																	isViewOnly={a.action === "view"}
																	isEditing={a.action === "edit"}
																	isDeleting={a.action === "delete"}
																/>
															</TxnFormProvider>
														}
													>
														{a.icon}
														<span className="capitalize hidden md:flex">
															{a.action}
														</span>
													</Button>
												))}
											</ButtonGroup>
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
										<span>Total Amount</span>
										<span className="text-sm text-muted-foreground">
											({meta.total} txns)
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
