import { formOptions, useSelector } from "@tanstack/react-form";
import type z4 from "zod/v4";
import { useGetTransactions } from "#/client/actions/txn.actions";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import type { Building, Committee, DonationType } from "#/types/enums";
import { useAppForm } from "@/components/ui/form/hooks";
import { Modal } from "@/components/ui/modal";
import { Amount } from "../shared/amount";
import { PaginationBar } from "../shared/pagination-bar";
import { Skeleton } from "../ui/skeleton";
import { BuildingFilter } from "./filters/building-filter";
import { DonationTypeFilter } from "./filters/donation-type-filter";
import { MineFilter } from "./filters/mine-filter";
import { SearchInput } from "./filters/search-input";
import { TxnTypeFilter } from "./filters/txn-type-filter";
import { UserFilter } from "./filters/user-filter";
import { YearFilter } from "./filters/year-filter";
import { TxnForm } from "./txn-form";
import { TxnListItem } from "./txn-list-item";

type Props = {
	committee: Committee;
	year: number;
};
export function TxnList({ committee, year }: Props) {
	const txnFormOptions = formOptions({
		defaultValues: {
			committee,
			txnType: TXN_TYPE.DONATION,
			year,
			building: undefined as Building | undefined,
			donationType: undefined as DonationType | undefined,
			mine: false as boolean,
			userId: undefined as string | undefined,
			page: 1,
			query: undefined as string | undefined,
			donationItemId: undefined as string | undefined,
		} satisfies z4.infer<typeof TxnFilterSchema>,
	});

	const form = useAppForm({
		...txnFormOptions,
		validators: { onChange: TxnFilterSchema },
		onSubmit: () => {},
	});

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
		isPending,
	} = useGetTransactions(formData);
	const { data: memberOptions = [], isPending: isMemberLoading } =
		useGetMemberOptions(committee);
	if (isPending || isMemberLoading)
		return (
			<div className="flex flex-col w-full gap-4">
				{Array.from({ length: 10 }, (_, i) => i).map((i) => (
					<Skeleton key={i} className="h-16 w-full" />
				))}
			</div>
		);

	const { items, ...meta } = txnPage;

	const setPage = (num: number) => form.setFieldValue("page", Math.max(1, num));
	const nextPage = () =>
		form.setFieldValue("page", Math.min(meta.totalPages, formData.page + 1));
	const prevPage = () =>
		form.setFieldValue("page", Math.max(1, formData.page - 1));

	return (
		<div className="flex flex-col w-full bg-background gap-6 py-8">
			<h2 className="title text-base px-4">Filters</h2>

			<form
				className="px-4"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<form.AppForm>
					<div className="flex gap-6 flex-wrap items-end justify-between">
						<TxnTypeFilter options={txnFormOptions} />
						{formData.txnType === TXN_TYPE.DONATION && (
							<BuildingFilter options={txnFormOptions} />
						)}
						<UserFilter
							options={txnFormOptions}
							memberOptions={memberOptions}
						/>
						<YearFilter options={txnFormOptions} />
						<MineFilter options={txnFormOptions} />
						{formData.txnType === TXN_TYPE.DONATION && (
							<DonationTypeFilter
								options={txnFormOptions}
								committee={committee}
							/>
						)}
						<SearchInput options={txnFormOptions} />
					</div>
				</form.AppForm>
			</form>

			<div className="flex flex-col w-full">
				<div className="grid grid-cols-12 gap-1 items-center  bg-primary text-primary-foreground p-4 font-semibold">
					<span className="hidden md:inline-flex">Date</span>
					<span className="col-span-8 md:col-span-5">Details</span>
					<span className="hidden md:inline-flex">
						{formData.txnType !== TXN_TYPE.DONATION ? "Mode" : "Flat"}
					</span>
					<span className="hidden md:inline-flex md:col-span-3">
						{formData.txnType === TXN_TYPE.TRANSFER ? "Counter User" : "User"}
					</span>
					<span className="col-span-4 md:col-span-2 text-right">Amount</span>
				</div>

				{txnPage?.items.map((txn, i) => (
					<Modal
						key={txn.id}
						headerClass={cn(
							"bg-linear-to-br from-primary via-primary/60 to-primary/30 p-4 text-primary-foreground rounded-t-lg text-xl",
						)}
						closeBtnClass="text-primary-foreground hover:text-accent"
						btnClass={cn(
							"grid grid-cols-12 gap-1 items-center text-sm px-4 py-6 md:py-4 justify-start w-full text-left",
							i % 2 === 1 && "bg-muted text-muted-foreground",
						)}
						title={`Update ${txn.txnType}`}
						content={
							<TxnForm
								committee={txn.committee}
								year={txn.year}
								type={txn.txnType}
								txn={txn}
							/>
						}
					>
						<TxnListItem txn={txn} />
					</Modal>
				))}

				{meta?.total === 0 ? (
					<div className="text-lg font-bold w-full p-4">No Records found</div>
				) : (
					<div className="flex items-center w-full justify-between bg-background p-4 border-b">
						<span className="font-semibold">Total Amount (with filters)</span>
						<Amount
							amount={normalizeMoney(meta.totalAmt)}
							className="text-xl"
						/>
					</div>
				)}

				<PaginationBar
					meta={meta}
					setPage={setPage}
					nextPage={nextPage}
					prevPage={prevPage}
				/>
			</div>
		</div>
	);
}
